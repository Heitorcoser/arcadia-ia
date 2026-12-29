(() => {
'use strict';
const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/* ---------- Mundo: mar e areia (mesmas fórmulas no JS e no shader) ---------- */
// ondas nascem a 350 m e chegam a cada 16 s (swell de período longo): dá tempo de crescer e quebrar lá fora e de abrir
// pela praia antes de chegar na areia (antes nasciam a 260 m, a cada 13 s, e só ficavam inteiras perto dos 150 m)
const SHORE = 12, C = 7.5, P = 16, Z0 = 350;
const BH = 420;   // meia largura da praia (era ~155): mapa quase 3× maior, com espaço de sobra para surfar ao longo da onda
function hash1(n) { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }
function terrainH(x, z) {
  let y = (SHORE - z) * 0.055; y = Math.max(y, -7);
  y += 0.18 * Math.sin(x * 0.045 + 0.5) * Math.sin(z * 0.06);
  const dz = Math.max(0, -z - 35); y += Math.min(dz * 0.04, 2) * (0.7 + 0.3 * Math.sin(x * 0.03));
  const ax = Math.abs(x); y += smooth(BH + 5, BH + 60, ax) * 16 * (1 - smooth(110, 200, z));
  /* Banco de areia a ~140 m da areia (levemente ondulado ao longo da praia), ~2,6 m mais raso que o fundo em volta,
     e um canal mais fundo a ~88 m. As ondas quebram no banco, a água branca cruza o canal (onde algumas renascem)
     e só depois chega na beira, como em muita praia de verdade. */
  y += 2.6 * Math.exp(-Math.pow((z - 140 - 8 * Math.sin(x * 0.012)) / 24, 2)) - 0.9 * Math.exp(-Math.pow((z - 88) / 22, 2));
  return y;
}
/* ---------- Ajustes salvos ---------- */
const IS_TOUCH = matchMedia('(pointer: coarse)').matches;
const CFG = { quality: IS_TOUCH ? 'medio' : 'alto', board: 'short', paint: 'classica', beach: 'farol', waveSize: 1.0, weather: true, bloom: true, flare: true, rays: true, grain: true, drops: true, mist: true, shake: true, types: null };
try { Object.assign(CFG, JSON.parse(localStorage.getItem('mare-dourada-cfg') || '{}')); } catch (e) { }
// brechas (mods só no seu aparelho), voz, chat e o resto do multiplayer social; veja mais abaixo
const MODS = { speed: 1, lowGrav: false, noWipe: false, bigBoard: false, waterWalk: false, ownWaves: false };
const modsOn = () => MODS.speed !== 1 || MODS.lowGrav || MODS.noWipe || MODS.bigBoard || MODS.waterWalk || MODS.ownWaves;
const VOICE = { on: false, stream: null, calls: new Map(), audios: new Map(), talking: false };
const CHAT = { last: 0, n: 0, seen: {} };
const ODD = { cursed: false, pale: null, paleOn: false, paleT: 200, paleLife: 0, px: 0, pz: 0, lamp: null, morseQ: null, morseT: 120, morseI: 0, morseS: 0, ghostUntil: 0, curseT: 0, said: 0, cfg: null };
// aula de surfe (tutorial): o resto está perto de "Ir para o pico"
const TUT = { on: false, i: 0, t: 0, ok: 0, ritmo: 1, pico: false, teclado: !IS_TOUCH, ac: {}, alvo: null, cfg: { ws: 0.8, types: Object.fromEntries(['pico', 'direita', 'esquerda'].map(k => [k, true])), beach: 'farol' } };
function saveCfg() { try { localStorage.setItem('mare-dourada-cfg', JSON.stringify(CFG)); } catch (e) { } }
if (typeof CFG.weather !== 'boolean') CFG.weather = true;
const QUAL = {
  baixo: { label: 'Baixo', pr: 0.75, shadow: 0, water: [0.9, 30, 1.17, 3], post: false, spray: 0.5, sparkle: 0 },
  medio: { label: 'Médio', pr: 1, shadow: 1024, water: [0.6, 44, 1.13, 2], post: true, spray: 0.8, sparkle: 0.6 },
  alto: { label: 'Alto', pr: 1.5, shadow: 2048, water: [0.45, 70, 1.1, 1], post: true, spray: 1, sparkle: 1 },
  ultra: { label: 'Ultra', pr: 2, shadow: 4096, water: [0.3, 110, 1.08, 1], post: true, spray: 1.4, sparkle: 1 }
};
/* Tipos de onda. "Direita/esquerda" seguem o costume do surfe: o lado para onde a onda abre
   visto por quem está surfando de frente para a praia. vp = velocidade de abertura lateral (m/s),
   que é a velocidade da onda dividida pelo seno do ângulo de abertura. */
const WTYPES = {
  pico:       { name: 'Pico',       desc: 'abre para os dois lados',   mode: 0, dir: 0,  vp: 8.5, hollow: 1.0, zOff: 0,   size: 1.0 },
  direita:    { name: 'Direita',    desc: 'abre para a sua direita',   mode: 2, dir: 1,  vp: 7.5, hollow: 1.0, zOff: 10,  size: 1.0 },
  esquerda:   { name: 'Esquerda',   desc: 'abre para a sua esquerda',  mode: 2, dir: -1, vp: 7.5, hollow: 1.0, zOff: 10,  size: 1.0 },
  fechadeira: { name: 'Fechadeira', desc: 'fecha tudo de uma vez',     mode: 1, dir: 0,  vp: 99,  hollow: 0.9, zOff: -6,  size: 1.0 },
  cheia:      { name: 'Cheia',      desc: 'quebra mole, sem tubo',     mode: 0, dir: 0,  vp: 6.0, hollow: 0.0, zOff: 18,  size: 0.9 },
  laje:       { name: 'Laje',       desc: 'tubo grosso e muito rápido', mode: 2, dir: 0, vp: 11,  hollow: 1.5, zOff: -14, size: 1.2 },
  beira:      { name: 'Beira',      desc: 'onda que quebra na areia', mode: 1, dir: 0, vp: 99, hollow: 1.1, zAbs: 24, size: 0.4, shoreW: 3.5, maxH: 1.25 },
  /* Tipos novos, pela física de quebra (número de Iribarren ξ = tanβ/√(H/L0): derrama < 0,5 < mergulha < 3,3 < sobe a praia)
     e pela forma do fundo:
     - Ponta (point break): a ondulação contorna um promontório e abre devagar e comprida, sempre do mesmo lado.
     - Dupla (double-up): duas ondas se somam (interferência construtiva); a energia junta quebra num fundo raso: grossa e oca.
     - Cunha (wedge): a onda refletida no molhe de pedra cruza a seguinte e soma; nasce um pico alto e estreito colado nas pedras.
     - De fora (sneaker set): a onda rara bem maior da série, que quebra muito mais para fora e pega todo mundo "dentro".
     - Surgente: ondulação longa num fundo íngreme (ξ alto): a base sobe a areia inteira sem formar crista quebrando. */
  ponta:      { name: 'Ponta',      desc: 'abre longa e devagar do promontório', mode: 2, dir: 0, vp: 5.5, hollow: 0.85, zOff: 12, size: 1.0, x0Abs: 135 },
  dupla:      { name: 'Dupla',      desc: 'duas ondas somadas: grossa e oca', mode: 0, dir: 0, vp: 10, hollow: 1.35, zOff: -10, size: 1.4, peak: 0.45, pw: 30, weight: 0.6 },
  cunha:      { name: 'Cunha',      desc: 'pico alto e estreito colado no molhe', mode: 0, dir: 0, vp: 6.0, hollow: 1.25, zOff: -16, size: 1.15, peak: 1.0, pw: 16, x0Abs: 122, weight: 0.7 },
  fora:       { name: 'De fora',    desc: 'a bomba rara que quebra lá fora', mode: 0, dir: 0, vp: 9.0, hollow: 1.0, zOff: 38, size: 1.75, weight: 0.35 },
  surgente:   { name: 'Surgente',   desc: 'sobe a areia sem quebrar', mode: 1, dir: 0, vp: 99, hollow: 0.0, zAbs: 13, size: 0.6, shoreW: 3.0, swash: 1.7, weight: 0.7, maxH: 1.0 },
  /* - Tubo rápido: a bancada é reta e rasa, a onda abre de lado muito depressa (ângulo de abertura pequeno).
       O tubo corre na sua frente: só sai quem bombeia e acelera.
     - Pipeline: bancada de coral rasa e em degrau. A onda chega de água funda e "tropeça" na laje: o lábio é jogado
       longe e grosso (tubo largo), cai de mais alto (demora mais) e o tubo fica aberto por muito mais tempo. */
  rapida:     { name: 'Tubo rápido', desc: 'o tubo corre muito rápido: só sai quem acelera', mode: 2, dir: 0, vp: 15, hollow: 1.3, zOff: -6, size: 1.05, weight: 0.7 },
  pipeline:   { name: 'Pipeline',   desc: 'laje de coral: tubo longo, grosso e perfeito', mode: 2, dir: -1, vp: 9, hollow: 1.8, zOff: -10, size: 1.3, landK: 1.35, weight: 0.6 }
};
const TYPE_KEYS = Object.keys(WTYPES);
/* Tipos de praia: o FUNDO decide como a onda quebra. O dono da sala (anfitrião ★) escolhe; vale a partir da próxima onda.
   max = limite do tamanho no ajuste · mult = tamanho base · hAdd = quanto o fundo raso deixa a onda mais oca
   zAdd/zMax = quebra mais para fora ou mais perto · shB = o fundo junta a energia mais cedo (a onda já chega grande lá fora) */
const BEACHES = {
  farol:  { name: 'Praia do Farol', desc: 'areia, de tudo um pouco', max: 2.5, types: null, mult: 1, hAdd: 0, zAdd: 0, zMax: 240, shB: 0 },
  baia:   { name: 'Baía Mansa', desc: 'fundo suave: ondas cheias para treinar', max: 1.5, types: ['cheia', 'pico', 'ponta', 'beira', 'surgente'], mult: 0.75, hAdd: -0.25, zAdd: 15, zMax: 225, shB: 0 },
  recife: { name: 'Recife da Laje', desc: 'pedra rasa: tubos grossos e rápidos', max: 3.0, types: ['laje', 'cunha', 'direita', 'esquerda', 'dupla', 'pico', 'rapida', 'pipeline'], mult: 1.15, hAdd: 0.2, zAdd: -8, zMax: 235, shB: 0.1 },
  ponta:  { name: 'Ponta do Molhe', desc: 'promontório e molhe: paredes longas', max: 2.5, types: ['ponta', 'cunha', 'direita', 'esquerda', 'rapida'], mult: 1, hAdd: 0, zAdd: 5, zMax: 240, shB: 0 },
  canhao: { name: 'Canhão', desc: 'um cânion no fundo junta a energia: ondas gigantes', max: 5.0, types: ['pico', 'dupla', 'fora', 'fechadeira', 'laje'], mult: 1.6, hAdd: 0.1, zAdd: 25, zMax: 285, shB: 0.45 }   // quebra até 285 m: a onda nasce a 350 m e termina de crescer aos 300 m
};
const BEACH_KEYS = Object.keys(BEACHES);
if (!CFG.types || typeof CFG.types !== 'object') CFG.types = {};
for (const k of TYPE_KEYS) if (typeof CFG.types[k] !== 'boolean') CFG.types[k] = true;
if (!BEACHES[CFG.beach]) CFG.beach = 'farol';

let T = 24; // tempo do mar
let LEVEL = 0; // nível da água na beira: negativo = recuou, positivo = subiu
/* ---------- Vento e clima ----------
   Tudo sai do tempo do mar T, então é igual para todos no multiplayer, sem mandar nada pela rede.
   Vento terral (sopra da terra para o mar) segura a face da onda: ela fica mais cavada, a superfície fica lisa e o
   vento arranca um véu de spray da crista para trás. Vento maral (do mar para a terra) empurra a crista: a onda
   quebra mais mole, o mar fica picado e aparecem carneirinhos lá fora. Nuvens e chuva chegam e vão embora devagar. */
const ENV = { wind: 0, kmh: 8, wz: 0, chop: 1, cloud: 0, rain: 0, temp: 24, hum: 60, storm: 0.3, sea: 1 };
function windAt(t) { return clamp(0.8 * Math.sin(t * TAU / 900 + 1.3) + 0.35 * Math.sin(t * TAU / 337 + 0.4), -1, 1); }
function windKmh(t) { return 5 + 17 * (0.5 + 0.5 * Math.sin(t * TAU / 610 + 2.1)); }
function cloudAt(t) { return clamp(0.35 + 0.65 * Math.sin(t * TAU / 1300 + 0.7) + 0.25 * Math.sin(t * TAU / 470 + 2.0), 0, 1); }
/* Temperatura e umidade (também só do tempo T). Juntas com o vento e as nuvens dão o "tempo do mar":
   tempo fechado, úmido e com vento do mar = mar agitado (ondas maiores, mais ondas boas, mais picado, maré mais forte
   e a água sobe na praia); tempo seco e calmo = mar manso, com calmarias e marolas entre as ondas. */
function tempAt(t) { return 23 + 6 * Math.sin(t * TAU / 1700 + 0.9) - 4 * cloudAt(t); }
function humAt(t) { return clamp(50 + 38 * cloudAt(t) + 8 * Math.sin(t * TAU / 530 + 2.4), 25, 98); }
function stormAt(t) {
  const k = clamp(windKmh(t) / 22, 0, 1);
  return clamp(0.45 * cloudAt(t) + 0.35 * (humAt(t) - 55) / 40 + 0.35 * Math.max(0, -windAt(t)) * k + 0.12 * (tempAt(t) - 24) / 6, 0, 1);
}
// quanto o vento muda o "oco" da onda (vale o vento da hora em que ela chega na bancada)
function windHollow(t) { const w = windAt(t), k = clamp(windKmh(t) / 18, 0.3, 1.2); return w > 0 ? 0.2 * w * k : 0.32 * w * k; }
function updateEnv() {
  ENV.wind = windAt(T); ENV.kmh = windKmh(T);
  const k = clamp(ENV.kmh / 18, 0.3, 1.2);
  ENV.wz = ENV.wind * ENV.kmh / 3.6;                       // m/s ao longo de z: + = terral (para o mar)
  ENV.temp = tempAt(T); ENV.hum = humAt(T); ENV.storm = stormAt(T);
  ENV.chop = 1 + 0.9 * Math.max(0, -ENV.wind) * k - 0.25 * Math.max(0, ENV.wind) * k;
  // ondinhas do mar (picado): poucas com tempo bom e calmo, muitas com mar agitado e vento do mar
  ENV.sea = 0.35 + 1.5 * ENV.storm + 0.5 * Math.max(0, -ENV.wind) * k;
  const on = CFG.weather !== false;
  ENV.cloud = on ? Math.min(cloudAt(T), lerp(0.42, 1, smooth(150, 260, clock))) : 0; /* os primeiros minutos são de tempo bom */ ENV.rain = on ? smooth(0.72, 0.95, ENV.cloud) : 0;
}
let wxCloud = -1;
const GREY_Z = new THREE.Color(0x7d8894), GREY_H = new THREE.Color(0xaab3bc);
/* Água na praia, segundo Stockdon et al. (2006): nível médio = maré + sobrelevação na zona de arrebentação
   (setup ≈ 0,35·β·√(H·L)), mais o espraiamento de cada onda (uma língua fina que sobe a areia freada pela
   gravidade e volta como refluxo) e uma oscilação lenta que acompanha as séries (onda longa / surf beat). */
const BETA = 0.055, GB = 9.8 * BETA, L0 = 9.8 * P * P / TAU;   // declive da praia, g·senβ, comprimento da onda ao largo
let TIDE = 0, TIDE_RATE = 0, SETUP = 0;
const sU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];
function updateLevel(dt = 0.016) {
  const TIDE_PERIOD = 420;                                                     // maré de verdade leva 12,4 h; aqui 7 min
  // maré: mais forte com o mar agitado, e a água ainda sobe um pouco na praia (ressaca) quando o tempo fecha
  TIDE = (0.24 + 0.2 * ENV.storm) * Math.sin(T * TAU / TIDE_PERIOD) + 0.22 * ENV.storm;
  TIDE_RATE = Math.cos(T * TAU / TIDE_PERIOD);
  // sobrelevação: proporcional às ondas quebrando agora
  let hb = 0;
  for (const w of W) if (w.e > 0 && w.zc > SHORE - 10) hb = Math.max(hb, w.height * (1 - 0.5 * smooth(0, 12, w.e)));
  const setupT = 0.35 * BETA * Math.sqrt(Math.max(hb, 0.3) * L0) * 0.8;
  SETUP = lerp(SETUP, setupT, 1 - Math.exp(-dt / 6));
  // onda longa ligada às séries: a água baixa por baixo do grupo grande que chega e sobe depois que ele quebra.
  // Soma 5 ondas (não só as 3 desenhadas): a mais velha só sai da conta quando já está a 200 m atrás da areia,
  // com peso zero. Antes ela saía com zc ≈ -32 m, no meio da gaussiana, e o nível pulava até 0,3 m a cada 13 s.
  const N = Math.floor(T / P);
  let ig = 0;
  for (let j = 0; j < 5; j++) {
    const p = waveParams(N - j), zc = Z0 - C * (T - p.n * P);
    const E = Math.pow(Math.max(p.height, 0.5) / 3.7, 1.5) * (p.type === 'cheia' ? 0.6 : 1);
    ig += -0.3 * E * Math.exp(-Math.pow((zc - 70) / 28, 2));
    ig += 0.3 * E * Math.exp(-Math.pow((zc + 12) / 22, 2));
  }
  LEVEL = clamp(TIDE + SETUP + ig, -0.9, 1.4);
  // espraiamento de cada onda: a língua só começa 32,5 s depois da onda nascer e dura até ~22 s, então os
  // espaços seguem as ondas N-2, N-3 e N-4 (cada língua vai até o fim, em vez de sumir quando a onda saía da lista)
  for (let i = 0; i < 3; i++) {
    const p = waveParams(N - 2 - i), s = SW[i];
    const tA = p.n * P + (Z0 - (SHORE + 4)) / C;                            // hora em que a espuma chega na beira
    const k = p.ty.swash || (p.type === 'cheia' ? 0.8 : p.type === 'beira' ? 1.15 : 1);
    s.n = p.n; s.ph2 = p.ph2;
    const hS = p.hShore ?? p.height;                                         // onda que morreu antes da beira sobe pouco
    s.Rh = clamp(0.375 * Math.sqrt(Math.max(hS, 0.5) * L0) * k * 0.85, 3, 24);   // alcance horizontal
    s.tau = T - tA; s.th = 0.1 + 0.035 * hS;
    sU[i].set(s.tau, s.Rh, s.th, s.ph2);
  }
}
const SW = [{ Rh: 3, tau: -1, th: 0, ph2: 0 }, { Rh: 3, tau: -1, th: 0, ph2: 0 }, { Rh: 3, tau: -1, th: 0, ph2: 0 }];
/* Cada onda guarda o tamanho e o tipo do momento em que nasceu. Assim, mexer nos Ajustes muda só as
   próximas ondas (antes as ondas já no mar mudavam de altura na hora, outro "teleporte"). */
const WCACHE = new Map();
function waveParams(n) {
  let p = WCACHE.get(n);
  if (p) return p;
  const set = (((n % 4) + 4) % 4) === 0;
  const cfg = waveCfg(), B = BEACHES[cfg.beach] || BEACHES.farol;
  const type = pickType(n, set), ty = WTYPES[type];
  let mult = 0.75 + 0.5 * hash1(n);
  if (set) mult *= 1.35;
  mult *= ty.size * Math.min(cfg.ws, B.max) * B.mult;
  // o tempo do mar na hora em que a onda chega: agitado = ondas maiores; calmo = mais calmarias (marolas)
  const st = stormAt(n * P + 25);
  mult *= 0.82 + 0.45 * st;
  const lull = !set && !ty.zAbs && hash1(n + 41.3) < 0.36 - 0.31 * st;
  if (lull) mult *= 0.62;
  // onda que quebra colada na areia não pode ser maior que a profundidade deixa (~1 m de onda em 0,7 m d'água):
  // antes a Beira e a Surgente chegavam com 2 a 3,6 m a 6 m da areia, onde a água tem ~30 cm
  if (ty.maxH) mult = Math.min(mult, ty.maxH / 3.7);
  // quebram no banco de areia (~120-180 m da areia; antes ~100 m): a surfada dura uns 50% mais
  // quanto maior a onda e mais rápido o lábio abre, mais longe ela quebra (normal ~150 m, série ~180 m, gigante até 285 m)
  const H0 = 3.7 * mult, zB = ty.zAbs ? ty.zAbs : clamp(125 + 28 * mult + ty.zOff + B.zAdd + (ty.vp < 50 ? Math.max(0, ty.vp - 7.5) * 3 : 0), 90, B.zMax);
  /* Largura: toda onda cobre praticamente a praia inteira (~720 m), para dar tempo de surfar. Só sobra uma faixa
     de mar liso no fim (60 a 90 m) para sair da onda quando ela acaba. */
  const hw = BH - 60;
  // nenhuma onda some: todas seguem até a areia
  let Ld = 900;
  /* Onda que renasce (como numa praia com banco e canal): a fechadeira quebra inteira, a água branca cruza um
     trecho mais fundo onde a espuma se desfaz e a onda segue do mesmo tamanho, lisa; perto da areia ela quebra de novo. */
  const rf = ty.mode === 1 && !ty.zAbs && !lull && zB > 90 && hash1(n + 71.9) < 0.35 + 0.25 * st;
  let rp = null, hShore = H0 * Math.max(0.45, Math.exp(-Math.max(0, zB - 24) / Ld));
  if (rf) {
    const zR = clamp(zB - 45 - 15 * hash1(n + 72.4), 40, 90);     // renasce no canal
    const zB2 = clamp(zR - 14 - 10 * hash1(n + 73.1), 26, 60);
    const mult2 = (0.45 * (zR - SHORE) * BETA + 0.2) / 3.7;        // do tamanho da água branca que chega ali
    rp = { zR, zB2, mult2, vp2: hash1(n + 75.2) < 0.55 ? 6 + 4 * hash1(n + 75.9) : 99, hollow2: 0.9 + 0.5 * hash1(n + 76.6),
      dx2: (hash1(n + 77.3) - 0.5), hw2: hw };
    hShore = 3.7 * mult2;
  }
  p = { n, set, type, ty, mult, height: H0, ph2: ((n * 1.3) % TAU + TAU) % TAU, hAdd: B.hAdd, wH: windHollow(n * P + 25), zAdd: B.zAdd, zMax: B.zMax, shB: B.shB,
    lull, zB, hw, Ld, rf, rp, hShore };
  WCACHE.set(n, p);
  if (WCACHE.size > 40) for (const k of [...WCACHE.keys()]) if (k < n - 12) WCACHE.delete(k);
  return p;
}
function swashFront(w, x, o) {
  const cusp = 1 + 0.2 * Math.sin(x * 0.21 + w.ph2) + 0.1 * Math.sin(x * 0.057 + w.ph2 * 2);   // cúspides de praia
  const Rh = w.Rh * cusp, U0 = Math.sqrt(2 * GB * Rh), Tsw = 2 * U0 / GB, tau = w.tau;
  if (!(tau >= 0 && tau <= Tsw)) return 1e3;
  o.up = tau < Tsw * 0.5 ? 1 : 0; o.u = U0 - GB * tau; o.th = w.th * (1 - 0.75 * tau / Tsw); o.k = tau / Tsw;
  return SHORE + 2 - (U0 * tau - 0.5 * GB * tau * tau);
}
const _sw = { up: 0, u: 0, th: 0, k: 0 };
const W = [{}, {}, {}];
const wU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];
const bU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];
const cU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];
const dU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];   // pico concentrado (cunha, dupla)
const eU = [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()];
const gU = [new THREE.Vector4(1, 0, 0, 0), new THREE.Vector4(1, 0, 0, 0), new THREE.Vector4(1, 0, 0, 0)];   // espuma (renascer)   // centro e meia largura da seção, vida da espuma, renascer
function pickType(n, set) {
  const cfg = waveCfg(), types = cfg.types, B = BEACHES[cfg.beach] || BEACHES.farol;
  const allowed = B.types || TYPE_KEYS;                       // a praia decide que ondas existem nela
  const on = allowed.filter(k => types[k]); const pool = on.length ? on : allowed;
  let p = pool;
  if (set) { const hol = pool.filter(k => WTYPES[k].hollow >= 1 && !WTYPES[k].zAbs); if (hol.length) p = hol; }
  // sorteio com peso (a "de fora" é rara), igual em todos os jogadores porque só depende de n
  let tot = 0; for (const k of p) tot += WTYPES[k].weight || 1;
  let r = hash1(n + 77.7) * tot;
  for (const k of p) { r -= WTYPES[k].weight || 1; if (r < 0) return k; }
  return p[p.length - 1];
}
function updateWaves() {
  const N = Math.floor(T / P);
  for (let i = 0; i < 3; i++) {
    const n = N - i;
    const wp = waveParams(n), set = wp.set, type = wp.type, ty = wp.ty, mult = wp.mult;
    const w = W[i];
    w.n = n; w.zc = Z0 - C * (T - n * P); w.mult = mult; w.set = set; w.type = type;
    w.ph2 = wp.ph2;
    w.mode = ty.mode; w.vp = ty.vp; w.hollow = ty.hollow > 0 ? Math.max(0.3, ty.hollow + wp.hAdd + (wp.wH || 0)) : 0; w.shB = wp.shB + clamp(0.1 * (wp.mult - 1), 0, 0.6);   // onda maior já chega grande lá fora
    w.dir = ty.mode === 2 ? (ty.dir || (hash1(n + 5.5) < 0.5 ? -1 : 1)) : 0;
    w.close = ty.mode === 1 ? 1 : 0;
    // onde fica a onda: o pico numa ponta da seção (direita/esquerda abre para o outro lado) ou no meio (pico)
    const side = hash1(n + 21.7) < 0.5 ? -1 : 1;
    w.hw = wp.hw;
    if (ty.mode === 2) {
      // abre para o lado: o pico nasce perto de uma ponta da praia e a onda abre por quase toda a praia
      // o pico cai em qualquer ponto da praia (com espaço para abrir para o lado); só a Ponta nasce no promontório
      w.x0 = -w.dir * (BH - 45) * (ty.x0Abs ? 1 : lerp(-0.35, 0.95, hash1(n + 13.1)));
      w.xc = w.x0 + w.dir * (w.hw - 20);
    } else {
      // pico / fechadeira: cobre a praia toda menos uma faixa em cada ponta; o pico cai em qualquer lugar do meio
      w.xc = (hash1(n + 14.2) - 0.5) * 30;
      w.x0 = ty.x0Abs ? side * ty.x0Abs * (BH / 150) * 0.85 : (hash1(n + 13.1) - 0.5) * 2 * BH * 0.55;
    }
    w.peak = ty.peak || 0; w.pw = ty.pw || 30;
    w.zBreak = wp.zB;                                               // longe da areia; onda maior quebra mais para trás
    w.shoreW = ty.shoreW || 14;
    w.height = 3.7 * mult;
    w.kF = 1 + Math.max(0, mult - 1.3) * 0.55;
    // a água branca perde força, mas só a que vai renascer apaga de vez (as outras seguem até a areia, menores)
    w.dkW = Math.max(wp.rf ? 0 : 0.45, Math.exp(-Math.max(0, w.zBreak - w.zc) / wp.Ld));
    w.foamK = wp.rf ? smooth(wp.rp.zR, wp.rp.zR + 15, w.zc) : 1;   // a espuma se desfaz antes de renascer
    // vários picos: o trecho de cada pico abre inteiro em ~9 s, antes da onda chegar na areia
    w.seed = hash1(n + 91.3) * TAU; w.bk = ty.mode === 2 ? 0.35 : 1;
    w.grow = 1; w.reform = false;
    let landK = ty.landK || 1, zAbs = ty.zAbs;
    // renasceu: daqui para a frente é outra onda (menor), que levanta do mar liso e quebra perto da areia
    if (wp.rf && w.zc < wp.rp.zR) {
      const r = wp.rp; w.reform = true;
      w.mult = r.mult2; w.height = 3.7 * r.mult2; w.mode = r.vp2 > 50 ? 1 : 0; w.vp = r.vp2; w.dir = 0; w.close = w.mode === 1 ? 1 : 0;
      w.hollow = r.hollow2; w.peak = 0; w.shB = 0; w.kF = 1; w.zBreak = r.zB2; w.shoreW = 14; landK = 1;
      w.x0 = clamp(w.x0 + r.dx2 * 120, -BH + 80, BH - 80); w.hw = r.hw2;
      w.dkW = 1; w.foamK = 1; w.grow = smooth(r.zR, r.zR - 10, w.zc);   // sai da altura da água branca para a da onda nova
    }
    // onda maior abre mais depressa ao longo da praia (senão o tubo fica um buraco curto) e a crista é mais curva
    if (w.vp < 50) w.vp *= clamp(Math.pow(w.mult / 1.2, 0.33), 0.9, 1.75);
    w.rr = w.mode === 1 ? 1 : 7 * Math.sqrt(Math.max(w.mult, 0.3)); w.bend = smooth(14, 70, w.zc) * clamp(0.7 + 0.3 * w.mult, 0.7, 2);
    // queda livre do lábio (onda gigante cai por mais tempo). Perto da praia a onda que ainda não quebrou já perdeu
    // altura pelo limite de profundidade (veja waveAt), então o lábio da quebra na beira cai de uma altura menor.
    let Hland = w.height;
    if (!zAbs) { const dl = 1 - smooth(45, 85, w.zc); Hland = lerp(Hland, Math.min(Hland, Math.max(0.3, -terrainH(0, w.zc)) + 0.5), dl); }
    w.land = clamp(Math.sqrt(2 * Hland / 9.8) * 1.15 * landK, 0.6, 3.6);   // Pipeline: lábio cai de mais longe
    w.e = T - (n * P + (Z0 - w.zBreak) / C);                     // tempo desde que o pico quebrou
    w.eShore = T - (n * P + (Z0 - (zAbs ? 13 : 24)) / C);      // na beira tudo quebra
    // a fechadeira que vai renascer quebra inteira bem antes (45 m), para chegar toda em espuma no ponto de renascer
    if (wp.rf && !w.reform) w.eShore = T - (n * P + (Z0 - (wp.rp.zR + 45)) / C);
    wU[i].set(w.zc, w.mult, w.ph2, w.land);
    bU[i].set(w.x0, w.e, w.mode, w.eShore);
    cU[i].set(w.vp, w.dir, w.hollow, w.shoreW);
    // onda maior é mais comprida (período maior), então a frente fica tão inclinada quanto a de uma onda normal.
    dU[i].set(w.peak, w.pw, w.shB, w.kF);
    eU[i].set(w.xc, w.hw, w.dkW, w.grow);
    gU[i].set(w.foamK, w.rr, w.seed, w.bend);
  }
}
/* ---------- A onda ----------
   O formato vem de uma simulação de água de verdade (estudio/onda_simula.py: escoamento potencial não linear), que
   acompanha a superfície desde o morro até o lábio bater na frente. O resultado virou uma tabela: para cada fase da
   quebra, a curva inteira da onda (costas, crista, lábio, teto do tubo, parede, pé e espuma da frente).
   Cada trecho da crista está numa fase diferente, porque a quebra corre de lado. A mesma tabela serve para o desenho
   (no shader) e para as regras (aqui): o surfista anda exatamente na água que aparece na tela. */
const OP = window.ONDA_PERFIL, ON = OP.np, OS = OP.ns, OU = OP.nu, OK = OP.k;   // OK = marcos: [trás, crista, ponta, parede, pé, frente]
const b64 = (s, T) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return T ? new T(a.buffer) : a; };
const oPt = b64(OP.P, Int16Array), oFo = b64(OP.F), oH = b64(OP.H, Int16Array), oFu = b64(OP.FU), oEn = b64(OP.EN), oCe = b64(OP.CE);
const lin = (t, p) => { const r = clamp((p - OP.ph0) / (OP.ph1 - OP.ph0), 0, 1) * (ON - 1), i = Math.min(r | 0, ON - 2), k = r - i; return [t[i][0] + (t[i + 1][0] - t[i][0]) * k, t[i][1] + (t[i + 1][1] - t[i][1]) * k]; };
function halfF(v) { const f = halfF.f || (halfF.f = new Float32Array(1)), u = halfF.u || (halfF.u = new Uint32Array(f.buffer)); f[0] = v; const x = u[0], s = (x >> 16) & 0x8000, e = ((x >> 23) & 255) - 112, m = x & 0x7fffff; if (e <= 0) return e < -10 ? s : s | ((m | 0x800000) >> (14 - e)); return e > 30 ? s | 0x7bff : s | (e << 10) | (m >> 13); }
function ondaTex(w, h, f) {
  const d = new Uint16Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = f(i, j); for (let c = 0; c < 4; c++) d[(j * w + i) * 4 + c] = halfF(v[c]); }
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.needsUpdate = true; return t;
}
const oArco = (() => { const a = new Float32Array(ON * OS); for (let j = 0; j < ON; j++) for (let i = OS - 2; i >= 0; i--) { const q = (j * OS + i) * 2; a[j * OS + i] = a[j * OS + i + 1] + Math.hypot(oPt[q] - oPt[q + 2], oPt[q + 1] - oPt[q + 3]) / 7000; } return a; })();   // comprimento da curva, da frente para trás
const texPerfil = ondaTex(OS, ON, (i, j) => { const q = (j * OS + i) * 2; return [oPt[q] / 7000, oPt[q + 1] / 7000, oFo[j * OS + i] / 150, oArco[j * OS + i]]; });
const texAltura = ondaTex(OU, ON, (i, j) => [oH[j * OU + i] / 20000, oFu[j * OU + i] / 150, 0, 1]);
/* Quanto tempo depois do pico principal cada ponto da crista quebra. O pico é arredondado (não é um bico em V) e a
   velocidade da quebra varia um pouco, como num fundo de verdade. */
function spreadAt(w, x) {
  const dx = x - w.x0;
  if (w.mode === 1) return Math.abs(dx) * 0.004 + 0.9 + 0.5 * Math.sin(x * 0.021 + w.seed) + 0.32 * Math.sin(x * 0.047 + w.seed * 2.3) + 0.16 * Math.sin(x * 0.113 + w.seed * 3.1);
  const s = w.mode === 2 ? dx * w.dir : Math.abs(dx), v = s >= 0 ? w.vp : 34;
  return (Math.sqrt(dx * dx + w.rr * w.rr) - w.rr) / v + 0.5 * Math.sin(x * 0.05 + w.seed) * (1 - Math.exp(-dx * dx / 900));   // seções: ora corre, ora espera
}
function brokenAge(w, x) {
  // na beira tudo quebra, mas não numa linha reta perfeita: o fundo varia e a quebra anda de lado
  return Math.max(w.e - spreadAt(w, x), w.eShore + 0.45 * Math.sin(x * 0.045 + w.ph2 * 1.7) + 0.25 * Math.sin(x * 0.017 + w.seed));
}
/* Limite de profundidade: a água branca tende a ~0,45 da profundidade do lugar (Thornton & Guza). */
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); }
// lado "morto" de uma direita/esquerda: a transição para a parte oca dura 14 m
function hollowAt(w, x) { return w.mode === 2 ? w.hollow * smooth(-14, 0, (x - w.x0) * w.dir) : w.hollow; }
// a crista não é uma régua: entorta de leve ao longo da praia
function crestZ(w, x) { return w.zc + w.bend * (2.2 * Math.sin(x * 0.011 + w.seed) + 1.0 * Math.sin(x * 0.027 + w.seed * 1.7) + 0.35 * Math.sin(x * 0.071 + w.ph2)); }
// tudo que a onda i é naquela coluna: idade da quebra, fase, altura (A), escala do comprimento (L) e posição da crista
const COL = [0, 1, 2].map(() => ({ x: NaN, T: NaN, a: 0, ph: 0, hc: 0, A: 0, A0: 0, L: 1, zc: 0, fo: 0, hl: 0 }));
function colW(i, x) {
  const c = COL[i]; if (c.x === x && c.T === T && c.v === LEVEL) return c;
  const w = W[i]; c.x = x; c.T = T; c.v = LEVEL;
  const a = c.a = brokenAge(w, x), hl = c.hl = hollowAt(w, x), ld = w.land, zc = c.zc = crestZ(w, x);
  c.hc = smooth(0.2, 0.75, hl); c.ph = clamp(a / ld, OP.ph0, OP.ph1);
  const shoal = clamp((Z0 - 80 - zc) / 110 + w.shB, 0, 1), sk = Math.sqrt(w.kF);
  let A = (1.3 + 2.4 * shoal * shoal) * clamp((Z0 - zc) / 50, 0, 1) * smooth(SHORE - (w.shoreW < 5 ? 2 : 0), SHORE + w.shoreW, zc) * w.mult;
  let lat = 0.87 + 0.1 * Math.sin(x * 0.03 + w.ph2) + 0.05 * Math.sin(x * 0.083 + w.seed);
  if (w.peak) { const q = (x - w.x0) / w.pw; lat *= lerp(1, 0.45 + 0.75 * Math.exp(-q * q), w.peak); }   // energia concentrada num pico
  A *= lat * (1 + 0.14 * smooth(-1.6, 0, a / ld) * (1 - smooth(0.2, 1.4, a / ld)));       // sobe na hora de quebrar
  const env = 1 - smooth(w.hw, w.hw + 40, Math.abs(x - w.xc)), post = smooth(ld * 1.25, ld * 1.25 + 4.5 * sk, a);
  A *= env * (1 - post * (1 - w.dkW));
  const D = Math.max(0.25, -terrainH(x, w.zc) + LEVEL), Hb = (0.45 * D + 0.2) * env;
  if (w.grow < 1) A = lerp(Hb, A, w.grow);                                                 // onda que renasce
  c.A0 = A;
  const m = smooth(-2.2, -0.2, a / ld), Lb = A * (0.92 + 0.2 * clamp(hl, 0, 1.9)) + 0.35;
  const A1 = post > 0 ? lerp(A, Math.min(A, Hb / 0.62), post) : A;
  c.A = w.foamK < 1 ? lerp(Hb, A1, w.foamK) : A1;
  c.L = lerp(Math.min(7 * w.kF, 24), lerp(Lb, Math.max(c.A * 1.3, 1.5), post * 0.85), m);
  if (w.foamK < 1) c.L = lerp(7, c.L, w.foamK);
  c.fo = clamp(c.A / 0.9, 0, 1) * Math.min(1, env * 1.5) * w.foamK;
  return c;
}
function tabU(tab, ph, u) {   // tabela [fase][u], interpolada
  const r = (ph - OP.ph0) / (OP.ph1 - OP.ph0) * (ON - 1), j = Math.min(r | 0, ON - 2), k = r - j;
  const q = clamp((u - OP.u0) / (OP.u1 - OP.u0), 0, 1) * (OU - 1), i = Math.min(q | 0, OU - 2), f = q - i, o = j * OU + i;
  return (tab[o] * (1 - f) + tab[o + 1] * f) * (1 - k) + (tab[o + OU] * (1 - f) + tab[o + OU + 1] * f) * k;
}
function tabH(tab, c, u) {
  let h = tabU(tab, c.ph, u);
  if (c.hc < 0.999) { const m = smooth(0.15, 1.7, c.ph), q = tabU(tab, Math.min(c.ph, 0.08), u) * (1 - m) + (m > 0 ? tabU(tab, Math.max(c.ph, 2.15), u) * m : 0); h = q + (h - q) * c.hc; }
  return h;
}
// ponto da curva da onda i na coluna x: s de 0 (costas) a 127 (frente). Escreve em out {y, z, ny, nz}
function perfilPt(i, x, s, out) {
  const c = colW(i, x), at = ph => {
    const r = (ph - OP.ph0) / (OP.ph1 - OP.ph0) * (ON - 1), j = Math.min(r | 0, ON - 2), k = r - j, n = Math.min(s | 0, OS - 2), f = s - n, o = (j * OS + n) * 2, g = t => (oPt[o + t] * (1 - f) + oPt[o + 2 + t] * f) * (1 - k) + (oPt[o + OS * 2 + t] * (1 - f) + oPt[o + OS * 2 + 2 + t] * f) * k;
    return [g(0) / 7000, g(1) / 7000];
  };
  let p = at(c.ph);
  if (c.hc < 0.999) { const m = smooth(0.15, 1.7, c.ph), a = at(Math.min(c.ph, 0.08)), b = at(Math.max(c.ph, 2.15)); p = [lerp(lerp(a[0], b[0], m), p[0], c.hc), lerp(lerp(a[1], b[1], m), p[1], c.hc)]; }
  out.z = c.zc - c.L * p[0]; out.y = c.A * p[1] + LEVEL * (1 - smooth(40, 120, out.z)); return out;
}
const _wo = { h: 0, foam: 0 }, _lw = { h: 0, foam: 0 };
function waveAt(x, z, out = _wo) {
  let h = 0, foam = 0;
  for (let i = 0; i < 3; i++) {
    const w = W[i], c = colW(i, x), d = z - c.zc, u = -d / c.L;
    if (c.A > 0.002 && u > OP.u0 && u < OP.u1) { h += c.A * tabH(oH, c, u) / 20000; if (c.ph > -0.5) foam += c.fo * tabH(oFu, c, u) / 150; }
    if (d > 0 && d < 90) { const ag = c.a - d / C; if (ag > 0) foam += 0.6 * smooth(w.land, w.land * 1.6, ag) * Math.exp(-d / 48) * c.fo * smooth(-9, 26, w.zc) * smooth(0.3, 1.4, -u); }   // rastro de espuma que fica para trás
  }
  h += LEVEL * (1 - smooth(40, 120, z));                       // nível médio na beira
  const df = clamp((z - SHORE) / 25, 0, 1);
  h += df * ENV.chop * (0.16 * Math.sin(0.21 * x + 0.6 * T + 0.03 * z) + 0.11 * Math.sin(0.13 * x - 0.17 * z + 0.9 * T) + 0.07 * Math.sin(0.37 * z + 0.3 * x + 1.3 * T));
  if (z < SHORE + 12) {                                         // língua de água subindo e descendo a areia
    const ter = terrainH(x, z);
    for (let i = 0; i < 3; i++) {
      const zf = swashFront(SW[i], x, _sw); if (zf > 500 || z < zf - 0.5) continue;
      if (Math.abs(x) > BH + 8 || ter > (SHORE + 2 - zf) * BETA + 0.6) continue;     // só na areia da praia
      const prof = Math.sqrt(clamp((z - zf) / 4, 0, 1));
      const hs = ter + _sw.th * prof + LEVEL * 0.15;
      if (hs > h) h = hs;
      if (_sw.up) foam += Math.exp(-Math.pow((z - zf) / 0.9, 2)) * 0.9;
    }
  }
  out.h = h; out.foam = foam; return out;
}
const waterH = (x, z) => waveAt(x, z).h;
function grad(x, z, gMax = 1.1) {
  const e = 0.3; const h = waterH(x, z); let gx = (waterH(x + e, z) - h) / e, gz = (waterH(x, z + e) - h) / e;
  const g = Math.hypot(gx, gz); if (g > gMax) { gx *= gMax / g; gz *= gMax / g; }   // parede vertical não vira foguete
  return { h, gx, gz };
}

const GLSL_COMMON = `
precision highp float;
uniform float uTime;
uniform vec4 uW[3];
uniform vec4 uB[3];
uniform vec4 uC[3];
uniform vec4 uD[3];
uniform float uLevel;
uniform vec4 uS[3];
uniform vec4 uEnv;
uniform vec4 uEnv2;
uniform vec4 uE[3];
uniform vec4 uG[3];
const float SHORE = 12.0;
const float GB = 0.539;
const float Z0 = 350.0;
const float BH = 420.0;
float terrainH(vec2 p){
  float x=p.x, z=p.y;
  float y=(SHORE - z)*0.055; y=max(y,-7.0);
  y += 0.18*sin(x*0.045+0.5)*sin(z*0.06);
  float dz=max(0.0,-z-35.0); y += min(dz*0.04,2.0)*(0.7+0.3*sin(x*0.03));
  float ax=abs(x); y += smoothstep(BH+5.0,BH+60.0,ax)*16.0*(1.0-smoothstep(110.0,200.0,z));
  float qb=(z-140.0-8.0*sin(x*0.012))/24.0, qt=(z-88.0)/22.0;
  y += 2.6*exp(-qb*qb) - 0.9*exp(-qt*qt);
  return y;
}
float swashFront(vec4 s, float x, out float up, out float u, out float th, out float k){
  float cusp=1.0+0.2*sin(x*0.21+s.w)+0.1*sin(x*0.057+s.w*2.0);
  float Rh=s.y*cusp; float U0=sqrt(2.0*GB*Rh); float Tsw=2.0*U0/GB; float tau=s.x;
  up=0.0; u=0.0; th=0.0; k=0.0;
  if(!(tau>=0.0 && tau<=Tsw)) return 1e3;
  up = tau<Tsw*0.5 ? 1.0 : 0.0; u=U0-GB*tau; th=s.z*(1.0-0.75*tau/Tsw); k=tau/Tsw;
  return SHORE+2.0-(U0*tau-0.5*GB*tau*tau);
}
float swashFrontAny(float x, float z, out float up, out float k){
  float best=1e3; up=0.0; k=0.0;
  if(abs(x)>BH+8.0) return best;
  for(int i=0;i<3;i++){ float u1,uu,th,k1; float zf=swashFront(uS[i],x,u1,uu,th,k1); if(zf<500.0 && z>zf-0.5 && zf<best){ best=zf; up=u1; k=k1; } }
  return best;
}
`;
/* A onda no shader: as mesmas contas de colW(), tabH() e waveAt() lá de cima. Mudou uma, mude a outra. */
const GLSL_ONDA = `
uniform sampler2D uPerfil; uniform sampler2D uAltura;
const float P0=${OP.ph0.toFixed(3)}, P1=${OP.ph1.toFixed(3)}, NF=${ON.toFixed(1)}, NS=${OS.toFixed(1)}, NU=${OU.toFixed(1)}, U0=${OP.u0.toFixed(3)}, U1=${OP.u1.toFixed(3)};
float linha(float ph){ return ((ph-P0)/(P1-P0)*(NF-1.0)+0.5)/NF; }
vec4 perfil(float s, float ph, float hc){
  float x=(s+0.5)/NS; vec4 p=texture2D(uPerfil,vec2(x,linha(ph)));
  if(hc<0.999){ float m=smoothstep(0.15,1.7,ph); vec4 q=mix(texture2D(uPerfil,vec2(x,linha(min(ph,0.08)))),texture2D(uPerfil,vec2(x,linha(max(ph,2.15)))),m); p=mix(q,p,hc); }
  return p; }
vec2 alturaU(float u, float ph, float hc){
  float x=((u-U0)/(U1-U0)*(NU-1.0)+0.5)/NU; vec2 p=texture2D(uAltura,vec2(x,linha(ph))).xy;
  if(hc<0.999){ float m=smoothstep(0.15,1.7,ph); vec2 q=mix(texture2D(uAltura,vec2(x,linha(min(ph,0.08)))).xy,texture2D(uAltura,vec2(x,linha(max(ph,2.15)))).xy,m); p=mix(q,p,hc); }
  return p; }
struct Col { float a; float ph; float hc; float A; float L; float zc; float fo; };
Col coluna(vec4 w, vec4 b, vec4 c, vec4 dd, vec4 ee, vec4 gg, float x){
  Col o; float dx=x-b.x, sp;
  if(b.z>0.5 && b.z<1.5) sp=abs(dx)*0.004+0.9+0.5*sin(x*0.021+gg.z)+0.32*sin(x*0.047+gg.z*2.3)+0.16*sin(x*0.113+gg.z*3.1);
  else { float s=b.z>1.5?dx*c.y:abs(dx); sp=(sqrt(dx*dx+gg.y*gg.y)-gg.y)/(s>=0.0?c.x:34.0)+0.5*sin(x*0.05+gg.z)*(1.0-exp(-dx*dx/900.0)); }
  float a=max(b.y-sp, b.w+0.45*sin(x*0.045+w.z*1.7)+0.25*sin(x*0.017+gg.z)); o.a=a;
  float hl=b.z>1.5 ? c.z*smoothstep(-14.0,0.0,dx*c.y) : c.z, ld=w.w;
  float zc=w.x+gg.w*(2.2*sin(x*0.011+gg.z)+1.0*sin(x*0.027+gg.z*1.7)+0.35*sin(x*0.071+w.z)); o.zc=zc;
  o.hc=smoothstep(0.2,0.75,hl); o.ph=clamp(a/ld,P0,P1);
  float shoal=clamp((Z0-80.0-zc)/110.0+dd.z,0.0,1.0), sk=sqrt(dd.w);
  float A=(1.3+2.4*shoal*shoal)*clamp((Z0-zc)/50.0,0.0,1.0)*smoothstep(SHORE-(c.w<5.0?2.0:0.0),SHORE+c.w,zc)*w.y;
  float lat=0.87+0.1*sin(x*0.03+w.z)+0.05*sin(x*0.083+gg.z);
  if(dd.x>0.0){ float q=dx/dd.y; lat*=mix(1.0,0.45+0.75*exp(-q*q),dd.x); }
  A*=lat*(1.0+0.14*smoothstep(-1.6,0.0,a/ld)*(1.0-smoothstep(0.2,1.4,a/ld)));
  float env=1.0-smoothstep(ee.y,ee.y+40.0,abs(x-ee.x)), post=smoothstep(ld*1.25,ld*1.25+4.5*sk,a);
  A*=env*(1.0-post*(1.0-ee.z));
  float D=max(0.25,-terrainH(vec2(x,w.x))+uLevel), Hb=(0.45*D+0.2)*env;
  if(ee.w<1.0) A=mix(Hb,A,ee.w);
  float m=smoothstep(-2.2,-0.2,a/ld), Lb=A*(0.92+0.2*clamp(hl,0.0,1.9))+0.35;
  float A1=post>0.0?mix(A,min(A,Hb/0.62),post):A;
  o.A=gg.x<1.0?mix(Hb,A1,gg.x):A1;
  o.L=mix(min(7.0*dd.w,24.0),mix(Lb,max(o.A*1.3,1.5),post*0.85),m);
  if(gg.x<1.0) o.L=mix(7.0,o.L,gg.x);
  o.fo=clamp(o.A/0.9,0.0,1.0)*min(1.0,env*1.5)*gg.x;
  return o; }
// altura (x) e espuma (y) de uma onda vista de cima
vec2 ondaU(Col c, float wz, float ld, float z, float soRastro){
  float d=z-c.zc, u=-d/c.L; vec2 r=vec2(0.0);
  if(soRastro<0.5 && c.A>0.002 && u>U0 && u<U1){ vec2 q=alturaU(u,c.ph,c.hc); r=vec2(c.A*q.x, c.ph>-0.5?c.fo*q.y:0.0); }
  if(d>0.0 && d<90.0){ float ag=c.a-d/7.5; if(ag>0.0) r.y+=0.6*smoothstep(ld,ld*1.6,ag)*exp(-d/48.0)*c.fo*smoothstep(-9.0,26.0,wz)*smoothstep(0.3,1.4,-u); }
  return r; }
`;

// relevo da água branca: três planos do mundo misturados pela inclinação, para nunca esticar nas ladeiras
const GLSL_BOLHA = `
uniform sampler2D uBolha;
vec4 bolha(vec3 p, vec3 n, float esc){                                    // xyz: ladeira (no mundo), w: altura
  vec3 w=abs(n); w*=w*w; w/=(w.x+w.y+w.z+1e-4); p.z+=uTime*3.4; p.y-=uTime*1.7; p/=esc;
  vec3 a=texture2D(uBolha,p.xz).xyz, b=texture2D(uBolha,p.xy+vec2(0.37,0.11)).xyz, c=texture2D(uBolha,p.zy+vec2(0.71,0.53)).xyz; a.xy-=0.5; b.xy-=0.5; c.xy-=0.5;
  return vec4(a.x*w.y+b.x*w.z, b.y*w.z+c.y*w.x, a.y*w.y+c.x*w.x, a.z*w.y+b.z*w.z+c.z*w.x); }
`;
const GLSL_SKY = `
uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunDir; uniform vec3 uSunColor;
vec3 skyCol(vec3 d){
  float y=max(d.y,0.0);
  vec3 c=mix(uHorizon,uZenith,pow(y,0.45));
  float s=max(dot(d,uSunDir),0.0);
  c+=uSunColor*(pow(s,8.0)*0.35+pow(s,64.0)*0.55);
  return c;
}
`;

/* ---------- Renderer, cena, câmera ---------- */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 4000);
scene.fog = new THREE.Fog(0xf2b07c, 140, 900);

const PRESETS = {
  dusk: { name: 'Fim de tarde', sun: new V3(-0.38, 0.13, 1).normalize(), zenith: 0x35507f, horizon: 0xf6ad78, sunColor: 0xffc98a,
    deep: 0x0d3a52, shallow: 0x2bb3a3, light: 0xffc590, lightI: 1.25, hemiSky: 0xffd2ad, hemiGround: 0xa9825e, hemiI: 0.62, cloud: 0xffc6a4 },
  noon: { name: 'Meio-dia', sun: new V3(0.25, 0.85, 0.45).normalize(), zenith: 0x2a74c9, horizon: 0xbfe2f3, sunColor: 0xfff3d6,
    deep: 0x0a4d78, shallow: 0x3ad7c3, light: 0xfff4e0, lightI: 0.72, hemiSky: 0xcfe9ff, hemiGround: 0xc9ab7c, hemiI: 0.46, cloud: 0xffffff }
};
let presetKey = 'dusk';

const skyU = { uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunDir: { value: new V3() }, uSunColor: { value: new THREE.Color() }, uNuv: { value: null }, uNuvC: { value: new THREE.Vector4(0.4, 0, 0, 1) }, uNuvCor: { value: new THREE.Color(0xffffff) } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*p; }`,
  fragmentShader: GLSL_SKY + `varying vec3 vDir; uniform sampler2D uNuv; uniform vec4 uNuvC; uniform vec3 uNuvCor;
    float dens(vec2 p){ vec4 a=texture2D(uNuv,p); vec4 b=texture2D(uNuv,p*4.3+0.31); return a.r*0.55+b.g*0.17+texture2D(uNuv,p*0.37+0.2).b*0.36; }
    void main(){ vec3 d=normalize(vDir); vec3 c=skyCol(d); float s=dot(d,uSunDir);
      if(d.y>0.012 && uNuvC.w>0.0){
        // camada alta, fina e riscada pelo vento
        vec2 h=d.xz/(d.y+0.10); float ci=texture2D(uNuv,h*vec2(0.22,0.05)+uNuvC.yz*0.4).g; ci=smoothstep(0.55,1.25,ci+texture2D(uNuv,h*0.045+0.5).b*0.6)*0.40;
        c=mix(c,mix(uNuvCor,uSunColor*1.25,0.35+0.4*pow(max(s,0.0),6.0)),ci*smoothstep(0.02,0.16,d.y)*(1.0-uNuvC.x*0.6));
        // cúmulos: base chata, topo cheio
        vec2 q=d.xz/(d.y+0.055)*0.105+uNuvC.yz, l=normalize(uSunDir.xz+0.001)*0.016; float lim=mix(0.70,0.30,uNuvC.x), n=dens(q), m=smoothstep(lim,lim+0.10,n);
        float n2=dens(q+l), sol=clamp((n-n2)*3.6+0.5,0.0,1.0), esp=smoothstep(lim+0.02,lim+0.30,n);
        vec3 cn=mix(uNuvCor*0.62+uZenith*0.16,uNuvCor*1.04,sol*(1.0-0.55*esp)); cn+=uSunColor*(1.0-esp)*pow(max(s,0.0),10.0)*0.9; cn=mix(cn,uHorizon,smoothstep(0.20,0.02,d.y)*0.72);
        c=mix(c,cn,m*smoothstep(0.012,0.07,d.y)*0.95*uNuvC.w); s=mix(s,min(s,0.9992),m);
      }
      c+=uSunColor*smoothstep(0.9993,0.9997,s)*1.6; if(d.y<0.0) c=mix(uHorizon,uHorizon*0.7,clamp(-d.y*3.0,0.0,1.0)); gl_FragColor=vec4(c,1.0); }`
}));
sky.renderOrder = -10;
scene.add(sky);

const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 1; sc.far = 260;
sun.shadow.bias = -0.0006;
scene.add(sun); scene.add(sun.target);

function carregaTex(src, srgb) { const t = new THREE.TextureLoader().load(src); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
const texAgua = carregaTex('tex/agua.webp'), texEspuma = carregaTex('tex/espuma.webp'), texBolha = carregaTex('tex/bolhas.webp');
/* Água */
const waterU = Object.assign({
  uTime: { value: 0 }, uW: { value: wU }, uB: { value: bU }, uC: { value: cU }, uD: { value: dU }, uLevel: { value: 0 }, uS: { value: sU }, uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() },
  uFogColor: { value: new THREE.Color() }, uFogNear: { value: 140 }, uFogFar: { value: 900 }, uFar: { value: 0 }, uBase: { value: 0 }, uSparkle: { value: 1 }, uUnder: { value: 0 },
  uEnv: { value: new THREE.Vector4(0, 1, 0, 0) }, uEnv2: { value: new THREE.Vector4(1, 0.3, 0, 0) }, uE: { value: eU }, uG: { value: gU },
  uPerfil: { value: texPerfil }, uAltura: { value: texAltura }, uAgua: { value: texAgua }, uEspuma: { value: texEspuma }, uBolha: { value: texBolha }, uCam: { value: new THREE.Vector2() }, uFina: { value: 1 }
}, skyU);
function makeWaterMat(far) {
  const u = Object.assign({}, waterU, { uFar: { value: far ? 1 : 0 }, uBase: { value: far ? -0.05 : 0 } });
  const VAR = `
      varying vec3 vWorld; varying vec3 vN; varying vec4 vE; varying vec4 vF;   // vE: espuma, rótulo z, esticado, fina · vF: tubo, altura da onda, bolha, comprimento da curva`;
  return new THREE.ShaderMaterial({
    defines: far ? { LONGE: 1 } : {},
    uniforms: u, transparent: true, fog: false, side: THREE.DoubleSide,   // face de baixo só aparece com a câmera submersa
    vertexShader: GLSL_COMMON + (far ? `uniform float uBase;` + VAR + `
      void main(){ vec3 wp=(modelMatrix*vec4(position,1.0)).xyz; wp.y=uBase; vWorld=wp; vN=vec3(0.0,1.0,0.0); vE=vec4(0.0,wp.z,1.0,0.0); vF=vec4(0.0); gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.0); }` : GLSL_ONDA + `
      uniform vec2 uCam; uniform sampler2D uEspuma; attribute float aL;
      ` + GLSL_BOLHA + VAR + `
      // resto do mar: marolas, nível e a língua d'água na areia
      void resto(vec2 p, inout float h, inout float foam){
        float x=p.x, z=p.y;
        h+=uLevel*(1.0-smoothstep(40.0,120.0,z));
        float df=clamp((z-SHORE)/25.0,0.0,1.0);
        h+=df*uEnv.y*(0.16*sin(0.21*x+0.6*uTime+0.03*z)+0.11*sin(0.13*x-0.17*z+0.9*uTime)+0.07*sin(0.37*z+0.3*x+1.3*uTime));
        if(z<SHORE+12.0){
          float ter=terrainH(p);
          for(int i=0;i<3;i++){
            float up,u,th,k; float zf=swashFront(uS[i],x,up,u,th,k);
            if(zf>500.0 || z<zf-0.5) continue;
            if(abs(x)>BH+8.0 || ter>(SHORE+2.0-zf)*0.055+0.6) continue;
            float prof=sqrt(clamp((z-zf)/4.0,0.0,1.0));
            h=max(h,ter+th*prof+uLevel*0.15);
            if(up>0.5){ float q=(z-zf)/0.9; foam+=exp(-q*q)*0.9; }
          }
        }
      }
      Col k0, k1, k2;
      void colunas(float x){ k0=coluna(uW[0],uB[0],uC[0],uD[0],uE[0],uG[0],x); k1=coluna(uW[1],uB[1],uC[1],uD[1],uE[1],uG[1],x); k2=coluna(uW[2],uB[2],uC[2],uD[2],uE[2],uG[2],x); }
      float meio(Col c){ return max(c.zc,10.0); }
      // lugar de um ponto da malha. slot 0-2: curva da onda; 3: praia; 4 e 5: entre as ondas; 6: lá fora
      vec3 lugar(float x, float slot, float t, out vec4 e, out vec4 f){
        float z, h=0.0, foam=0.0; e=vec4(0.0,0.0,1.0,0.0); f=vec4(0.0); float eu=-1.0;
        if(slot<2.5){
          Col c=k0; float ld=uW[0].w; if(slot>1.5){ c=k2; ld=uW[2].w; } else if(slot>0.5){ c=k1; ld=uW[1].w; }
          eu=slot; vec4 p=perfil(t,c.ph,c.hc); z=meio(c)-c.L*p.x; h=c.A*p.y; if(c.ph>-0.5) foam=c.fo*p.z;
          e.y=meio(c)-c.L*aL; f.w=c.L*p.w;
          float kC=${OK[1].toFixed(1)}, kT=${OK[2].toFixed(1)}, kW=${OK[3].toFixed(1)}, kF_=${OK[4].toFixed(1)};
          float ab=smoothstep(0.05,0.5,c.ph)*c.hc*(1.0-smoothstep(1.6,2.2,c.ph)); float q=(t-kT)/13.0;
          e.w=clamp(max(ab*exp(-q*q), 0.55*smoothstep(-1.0,0.0,c.ph)*exp(-pow((t-kC-3.0)/9.0,2.0))),0.0,1.0);
          f.x=ab*smoothstep(kT-1.0,kT+9.0,t)*(1.0-smoothstep(kF_-6.0,kF_+10.0,t))*smoothstep(0.25,0.9,c.ph);
          f.y=c.A; f.z=smoothstep(1.0,1.35,c.ph)*c.fo;
          // a beirada do lábio é rasgada, com dedos de água de vários tamanhos
          float mu=slot>1.5?uW[2].y:slot>0.5?uW[1].y:uW[0].y, xr=x/sqrt(max(mu,1.0)); float rg=(sin(xr*1.9+uTime*0.7)+sin(xr*4.3-uTime*0.9+1.0)*0.7+sin(xr*0.63+2.0)*0.9)*0.35*exp(-pow((t-kT)/5.0,2.0))*ab*(1.0-smoothstep(1.0,1.3,c.ph));
          z-=rg*0.035*c.A; h-=(rg+0.3*abs(rg))*0.05*c.A;
        } else {
          float a0=meio(k0)-4.0*k0.L, b0=meio(k0)+4.2*k0.L, a1=meio(k1)-4.0*k1.L, b1=meio(k1)+4.2*k1.L, a2=meio(k2)-4.0*k2.L, b2=meio(k2)+4.2*k2.L;
          if(slot<3.5){ float zm=min(16.0,a2); z=t<0.62 ? mix(-32.0,zm,t/0.62) : mix(zm,a2,(t-0.62)/0.38); }
          else if(slot<4.5) z=mix(b2,a1,t); else if(slot<5.5) z=mix(b1,a0,t); else z=mix(b0,410.0,t);
          e.y=z;
        }
        z=min(z,410.0);
        h+=0.0; vec2 r;
        r=ondaU(k0,uW[0].x,uW[0].w,z,eu==0.0?1.0:0.0); h+=r.x; foam+=r.y;
        r=ondaU(k1,uW[1].x,uW[1].w,z,eu==1.0?1.0:0.0); h+=r.x; foam+=r.y;
        r=ondaU(k2,uW[2].x,uW[2].w,z,eu==2.0?1.0:0.0); h+=r.x; foam+=r.y;
        resto(vec2(x,z),h,foam);
        e.x=foam; return vec3(x,h,z);
      }
      void main(){
        float x=clamp(uCam.x+position.x,-500.0,500.0), slot=position.y, t=position.z;
        vec4 e,f,e2,f2; colunas(x); vec3 p=lugar(x,slot,t,e,f);
        float dt=slot<2.5?-1.0:0.02, sg=1.0; if(slot<2.5 && t<0.5){ dt=1.0; sg=-1.0; } if(slot>2.5 && t>0.97){ dt=-0.02; sg=-1.0; }
        vec3 ps=lugar(x,slot,t+dt,e2,f2);
        e.z=clamp(length(ps-p)/max(abs(e2.y-e.y),0.02),0.6,6.0);
        colunas(x+0.35); vec3 px=lugar(x+0.35,slot,t,e2,f2);
        vec3 n=cross((ps-p)*sg,px-p); float l=length(n); n=l>1e-7?n/l:vec3(0.0,1.0,0.0);
        // água branca não é lisa: grumos que sobem e rolam para a frente
        float bol=clamp(f.z,0.0,1.0)*smoothstep(0.45,1.0,e.x);
        if(bol>0.01){ float gm=max(f.y,0.8), es=3.6+gm*0.9; float b=bolha(p,n,es).w*0.65+bolha(p,n,es*0.37).w*0.35; p+=n*(b-0.42)*bol*(0.35+0.26*gm); f.z=bol; } else f.z=0.0;
        vWorld=p; vN=n; vE=e; vF=f;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);
      }`),
    fragmentShader: GLSL_COMMON + GLSL_SKY + `
      uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar; uniform float uSparkle; uniform float uUnder; uniform float uFina;
      uniform sampler2D uAgua; uniform sampler2D uEspuma;` + GLSL_BOLHA + VAR + `
      float hash2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      vec2 hash22(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
      void main(){
        #ifdef LONGE
        if(abs(vWorld.x)<499.0 && vWorld.z<408.0) discard;
        #endif
        vec3 Vd=cameraPosition-vWorld; float dist=length(Vd); vec3 V=Vd/dist;
        if(!gl_FrontFacing){
          if(uUnder<0.5) discard;
          // vista de baixo: a superfície como um teto claro que ondula, com a espuma fazendo sombra
          vec2 qu=vWorld.xz; float r1=texture2D(uAgua,qu*0.11+uTime*0.02).b, r2=texture2D(uAgua,qu*0.19-uTime*0.03).b;
          float jan=smoothstep(0.55,0.85,-V.y), br=pow(clamp(r1+r2-0.55,0.0,1.0),3.0);
          vec3 cu=mix(uDeep*0.9,uShallow*1.1+vec3(0.05),0.35+0.5*jan)+uSunColor*br*0.35; cu=mix(cu,vec3(0.75,0.82,0.82)*(0.45+0.4*jan),clamp(vE.x,0.0,1.0)*0.7);
          gl_FragColor=vec4(mix(cu,mix(uDeep,uShallow,0.32)*mix(1.0,1.7,smoothstep(0.0,1.0,-V.y)),smoothstep(2.0,16.0,dist)),1.0); return;
        }
        if(uUnder>0.5){ gl_FragColor=vec4(mix(uDeep,uShallow,0.32)*(1.0+0.35*clamp(vE.x,0.0,1.0)),1.0); return; }   // do outro lado de outra onda
        vec2 q=vWorld.xz, qa=vec2(vWorld.x,vE.y);                       // qa: preso na água (sobe a parede com ela)
        vec3 N=normalize(vN);
        float longe=smoothstep(30.0,260.0,dist), vento=0.55+0.45*uEnv.y, est=clamp(1.0/vE.z,0.25,1.0);
        // três tamanhos de ondulação; de longe só a maior conta
        vec3 a1=texture2D(uAgua,qa*0.036+vec2(uTime*0.006,uTime*0.004)).xyz-0.5, a2=texture2D(uAgua,qa.yx*0.115+vec2(-uTime*0.017,uTime*0.013)).xyz-0.5, a3=texture2D(uAgua,qa*0.41+vec2(uTime*0.05,-uTime*0.04)).xyz-0.5;
        vec2 sl=(a1.xy*0.55+a2.yx*0.5*(1.0-0.6*longe)+a3.xy*0.42*(1.0-longe))*vento*mix(1.0,0.75,clamp(vF.y*0.1,0.0,1.0));
        sl.y*=mix(0.45,1.0,est);
        vec3 Tx=normalize(vec3(1.0,0.0,0.0)-N*N.x), Tz=cross(Tx,N);
        vec3 n=normalize(N-Tx*sl.x*0.62-Tz*sl.y*0.62);
        float nv=max(dot(n,V),0.0);
        float fres=0.022+0.978*pow(1.0-nv,5.0); fres=mix(fres,min(fres,0.55),longe*0.6);
        vec3 R=reflect(-V,n); float baixo=smoothstep(0.02,-0.25,R.y); R.y=abs(R.y);
        vec3 sky=mix(skyCol(R),uDeep*0.8+uHorizon*0.12,baixo);
        float depth=vWorld.y-terrainH(q), ceu=1.0-0.5*uEnv.z;
        // cor do corpo d'água: areia no raso, verde no meio, azul fundo
        vec3 sandC=vec3(0.78,0.66,0.46)*(0.5+0.5*max(uSunDir.y,0.25))*ceu;
        vec3 fundo=mix(uDeep,uShallow,0.10+0.10*a1.z);
        vec3 base=mix(sandC*mix(vec3(1.0),uShallow*1.5,0.35),mix(uShallow*0.62,fundo,smoothstep(0.7,3.4,depth)),1.0-exp(-max(depth,0.0)*1.25));
        // a parede da onda é mais fina em cima: a luz atravessa e ela fica verde, mais ainda com o sol atrás
        float alt=clamp(vWorld.y/max(vF.y,0.6),0.0,1.15), par=1.0-smoothstep(0.35,0.98,N.y);
        float contra=pow(clamp(dot(-V,normalize(uSunDir+vec3(0.0,0.12,0.0)))*0.5+0.5,0.0,1.0),2.6);
        float gross=vF.y*(1.05-0.8*alt)+0.35;                              // metros de água que a luz atravessa
        float passa=exp(-gross*mix(0.75,0.34,contra))*smoothstep(0.15,1.6,vF.y)*(0.35+0.65*par);
        passa=max(passa,vE.w*exp(-vF.y*0.035)*0.85);
        vec3 verde=uShallow*vec3(0.95,1.0,0.98)+vec3(0.04,0.07,0.06);
        base=mix(base,verde*(0.42+0.95*contra),clamp(passa*1.15,0.0,0.92));
        base+=uSunColor*vec3(0.55,0.75,0.35)*pow(contra,3.0)*passa*0.55*(1.0-0.7*uEnv.z);
        base*=0.80+0.28*max(dot(n,uSunDir),0.0)+0.14*n.y;
        base*=1.0-0.62*vF.x*(1.0-0.75*clamp(passa,0.0,1.0));              // dentro do tubo a luz só entra pela boca
        // fios d'água puxados parede acima
        float fio=texture2D(uAgua,vec2(vWorld.x*0.23,qa.y*0.018)).b-0.5; base*=1.0+fio*0.42*par*smoothstep(0.8,2.2,vE.z)*(1.0-longe);
        vec3 col=mix(base,sky*(1.0-0.55*vF.x),fres*(1.0-0.35*vF.x));
        float sd=max(dot(R,uSunDir),0.0);
        col+=uSunColor*(pow(sd,420.0)*2.6+pow(sd,60.0)*0.30)*(1.0-vF.x)*ceu;
        if(uSparkle>0.0){ vec2 gq=q*7.0+vec2(floor(uTime*7.0)*0.37,0.0); float g=hash2(floor(gq)), gr0=length(fract(gq)-0.5); col+=uSunColor*step(0.985,g)*smoothstep(0.42,0.05,gr0)*pow(sd,9.0)*2.6*uSparkle*(1.0-longe)*smoothstep(3.0,14.0,dist); }

        // ---- espuma: a renda some do fino para o grosso, como espuma que vai estourando
        float br_=clamp(vF.z*1.4,0.0,1.0); vec2 qe=qa; if(br_>0.5){ vec3 an=abs(N); vec3 pr=vWorld+vec3(0.0,-uTime*1.7,uTime*3.4); qe=an.y>0.55?pr.xz:(an.z>an.x?pr.xy:pr.zy); } vec4 e1=texture2D(uEspuma,qe*0.052+vec2(0.0,uTime*0.004)), e2=texture2D(uEspuma,qe*vec2(0.137,0.137)+vec2(0.37,uTime*0.008)), e3=texture2D(uEspuma,qe*0.62);
        float per=1.0-smoothstep(18.0,70.0,dist);
        float ren=e1.r*0.55+e2.r*0.45; ren=mix(ren,ren*0.86+e3.r*0.14,per);
        float fA=clamp(vE.x,0.0,1.6);
        float rasg=vF.z>0.0?0.0:1.0;
        // beira da areia, carneirinhos com vento e borda da língua d'água
        float beira=0.55*smoothstep(0.55,0.04,depth)*smoothstep(-26.0,-6.0,-abs(q.y-6.0)+0.0);
        fA=max(fA,beira*(0.55+0.45*sin(uTime*0.35+q.x*0.05)));
        float caps=max(max(0.0,-uEnv.x),uEnv2.y*0.75)*smoothstep(30.0,90.0,q.y)*smoothstep(0.60,0.80,texture2D(uAgua,q*0.011+vec2(uTime*0.004,uTime*0.011)).b+0.16*a2.z)*0.62;
        fA=max(fA,caps);
        float swUp, swK; float zf=swashFrontAny(q.x,q.y,swUp,swK);
        float onSand=step(zf,1e2)*smoothstep(SHORE+3.0,SHORE-1.0,q.y);
        float fq=(q.y-zf)/(0.35+0.9*e1.r); fA=max(fA,exp(-fq*fq)*swUp*1.15); fA=max(fA,onSand*(0.52-0.35*swK)*smoothstep(9.0,0.0,q.y-zf));
        float lim=1.0-fA*0.98, mac=mix(0.34,0.13,per);
        float cob=smoothstep(lim-mac*0.5,lim+mac,ren)*smoothstep(0.02,0.16,fA);
        cob=max(cob,smoothstep(0.92,1.18,fA));
        cob*=mix(1.0,0.72+0.28*e3.g,per*(1.0-smoothstep(0.7,1.2,fA)));
        // relevo da espuma grossa
        float gm=max(vF.y,0.8), gr=smoothstep(0.55,1.1,fA), es=3.6+gm*0.9, hb=0.6, hb2=0.6; vec3 nf=N;
        if(gr>0.01){
          vec3 Ng=normalize(cross(dFdx(vWorld),dFdy(vWorld))), Nw=normalize(mix(N,Ng*sign(dot(Ng,N)+0.001),0.8));
          vec4 g1=bolha(vWorld,Nw,es), g2=bolha(vWorld,Nw,es*0.31); hb=g1.w; hb2=g2.w;
          vec3 gg=g1.xyz*0.85+g2.xyz*0.75*(1.0-longe*0.6); if(per>0.0) gg+=bolha(vWorld,Nw,es*0.1).xyz*0.45*per;
          nf=normalize(N-(gg-N*dot(gg,N))*gr*2.6);
        }
        vec2 sb=vec2(0.0);
        sb+=(vec2(e2.r,e1.r)-0.5)*0.22;
        nf=normalize(nf-Tx*sb.x-Tz*sb.y);
        float sol=max(dot(nf,uSunDir),0.0), ao=mix(1.0,smoothstep(0.18,0.72,hb*0.55+hb2*0.45),gr*0.85);
        float atr=pow(contra,2.0)*0.30*(1.0-gr*0.5);
        vec3 amb=(uZenith*0.62+uHorizon*0.50+vec3(0.16,0.17,0.19))*ceu;
        vec3 fc=amb*(0.70+0.38*nf.y)*mix(vec3(0.46,0.60,0.74),vec3(1.0),ao)+uSunColor*(sol*0.42+atr)*ceu;
        fc*=1.0-0.45*vF.x;
        fc=min(fc,vec3(1.05));
        col=mix(col,mix(col,fc,0.80+0.20*e3.g),cob);
        // bolhas embaixo da espuma: a água em volta clareia
        col=mix(col,uShallow*0.75+vec3(0.16,0.20,0.19),(1.0-cob)*clamp(fA*0.5,0.0,0.38));
        if(uEnv.w>0.01 && dist<60.0){                                     // chuva: anéis de gota na água
          vec2 g=q*1.3; vec2 id=floor(g); vec2 fr=fract(g)-0.5; float rr=hash2(id); float ph=fract(uTime*1.1+rr);
          float dd=length(fr-(hash22(id+3.1)-0.5)*0.6);
          col+=vec3(0.75,0.82,0.88)*smoothstep(0.045,0.0,abs(dd-ph*0.42))*(1.0-ph)*uEnv.w*0.3;
        }
        float sheet=onSand*(1.0-smoothstep(0.02,0.35,depth));            // lâmina fina na areia: espelho do céu
        col=mix(col,mix(vec3(0.50,0.41,0.29)*ceu,sky,0.35+0.5*fres),sheet*0.55*(1.0-cob));
        float alpha=clamp(max(smoothstep(0.0,0.9,depth), smoothstep(0.0,0.03,depth)*0.6*onSand)+cob*0.9,0.0,1.0);
        float fogF=smoothstep(uFogNear,uFogFar,dist);
        col=mix(col,skyCol(normalize(vec3(-V.x,0.012,-V.z))),fogF);
        gl_FragColor=vec4(col,alpha);
      }`
  });
}
/* Uma malha só para o mar inteiro. As linhas ficam presas em cada onda (a curva do lábio tem linhas próprias) e as
   colunas ficam juntas perto da câmera e abrem de longe. */
function makeWaterGeo(q) {
  const [dx, meia, cresce, passo] = q, xs = [];
  for (let i = -meia; i <= meia; i++) xs.push(i * dx);
  let a = meia * dx, p = dx; while (a < 1000) { p *= cresce; a += p; xs.push(a); xs.unshift(-a); }
  const ln = [], N = OS - 1;
  const nPraia = passo > 1 ? 34 : 60; for (let i = 0; i <= nPraia; i++) ln.push([3, i / nPraia]);
  const onda = s => { for (let k = N; k >= 0; k -= passo) ln.push([s, k]); if (N % passo) ln.push([s, 0]); };
  const vao = s => { for (let i = 1; i < 9; i++) ln.push([s, i / 9]); };
  onda(2); vao(4); onda(1); vao(5); onda(0); for (let i = 1; i <= 8; i++) ln.push([6, i / 8]);
  const aL = new Float32Array(xs.length * ln.length); { let k = 0; for (const [s, t] of ln) for (let i = 0; i < xs.length; i++) aL[k++] = s < 3 ? OP.L[t] : 0; }
  const nx = xs.length, nz = ln.length, pos = new Float32Array(nx * nz * 3), idx = new Uint32Array((nx - 1) * (nz - 1) * 6); let o = 0;
  for (const [s, t] of ln) for (const x of xs) { pos[o++] = x; pos[o++] = s; pos[o++] = t; }
  o = 0; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const v = j * nx + i; idx[o++] = v; idx[o++] = v + nx; idx[o++] = v + 1; idx[o++] = v + 1; idx[o++] = v + nx; idx[o++] = v + nx + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aL', new THREE.BufferAttribute(aL, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
const water = new THREE.Mesh(makeWaterGeo([0.45, 70, 1.1, 1]), makeWaterMat(false)); water.renderOrder = 2; water.frustumCulled = false;
scene.add(water);
const farGeo = new THREE.PlaneGeometry(5000, 4000, 2, 2); farGeo.rotateX(-Math.PI / 2); farGeo.translate(0, 0, 1900);
const farWater = new THREE.Mesh(farGeo, makeWaterMat(true)); farWater.renderOrder = 1; farWater.frustumCulled = false;
scene.add(farWater);

/* Efeitos da quebra: o lábio pinga enquanto cai, explode quando bate na água, o ar preso cospe spray pela boca do
   tubo, o vento arranca um véu da crista e a água branca vai jogando pedaços para cima enquanto rola. */
const spitT = [0, 0, 0], _pp = { y: 0, z: 0 }, _pq = { y: 0, z: 0 };
function lipSpray(dt) {
  if (dt < 0.001) return;
  const cx = camera.position.x, off = Math.max(0, ENV.wind) * clamp(ENV.kmh / 18, 0.3, 1.3), ql = sprayMul();
  for (let i = 0; i < 3; i++) {
    const w = W[i];
    if (w.zc < SHORE + 2 || w.zc > Z0 - 15) continue;
    const g = 9.8, larg = 70 + 26 * Math.min(w.mult, 8), n = Math.round(26 * ql), pk = dt * 2 * larg / n;   // pk × taxa por metro por segundo
    for (let t = 0; t < n; t++) {
      const x = cx + (Math.random() * 2 - 1) * larg; if (Math.abs(x) > BH - 5) continue;
      const c = colW(i, x), A = c.A; if (A < 0.35) continue;
      const ph = c.ph, r = Math.random, vg = Math.sqrt(g * A), dens = 1 / clamp(Math.sqrt(A), 0.7, 4);
      if (ph > -0.45 && ph < 0.9 && off > 0.1 && A > 1.4 && r() < pk * 1.6 * off * dens) {          // véu do terral
        perfilPt(i, x, OK[1] + r() * 6, _pp);
        spawn(1, x, _pp.y + 0.1, _pp.z, rs(0.3), 0.8 + 0.25 * vg * r(), 1 + ENV.wz * 0.9, 0.5 + A * 0.24, 1.3 + r(), 0.30);
        if (r() < 0.6) spawn(0, x, _pp.y + 0.05, _pp.z, rs(0.4), 1.5 + 0.3 * vg * r(), 1.2 + ENV.wz, 0.35 + A * 0.1, 0.9 + r() * 0.5, 0.75);
      }
      if (c.hc > 0.4 && ph > 0.12 && ph < 0.98 && r() < pk * 2.6 * ph * dens) {                      // lábio pingando
        perfilPt(i, x, OK[2] - 1 + r() * 3, _pp);
        spawn(0, x, _pp.y, _pp.z, rs(0.4), 0.6 - ph * vg * 0.6, -C - vg * 0.32, 0.22 + A * 0.075, 0.45 + r() * 0.4, 0.85);
      }
      if (c.hc > 0.4 && ph >= 0.93 && ph < 1.4) {                                                     // explosão
        const k = 1 - Math.abs(ph - 1.08) / 0.34, u = 1.12 + 0.3 * (ph - 0.93) / 0.4; if (k <= 0) continue;
        const z = c.zc - c.L * u, y = LEVEL * (z < 80 ? 1 : 0) + A * 0.1;
        if (r() < pk * 9 * k * dens) spawn(3, x + rs(0.5), y + A * 0.05, z - r() * 0.2 * A, rs(0.7), vg * (0.55 + 0.85 * r() * k), -C * 0.75 - rs(1.2), A * (0.26 + 0.22 * r()), 0.9 + 0.16 * vg * r(), 0.95);
        if (r() < pk * 8 * k * dens) spawn(0, x + rs(0.6), y + A * 0.1, z, rs(1.3), vg * (0.8 + 1.0 * r() * k), -C * 0.6 + rs(1.6), A * (0.22 + 0.25 * r()), 0.9 + 0.14 * vg, 0.95);
        if (r() < pk * 2.2 * k * dens) spawn(1, x + rs(1), y + A * 0.4, z, rs(0.5), vg * 0.35, -C * 0.45, A * (0.8 + 0.5 * r()), 2.2 + r() * 1.6, 0.34);
      }
      if (ph >= 1.3 || (c.hc <= 0.4 && ph > 0.2)) {                                                   // água branca rolando
        const v = smooth(9, 2, c.a - w.land) * c.fo; if (v < 0.03) continue;
        perfilPt(i, x, c.hc > 0.4 || ph > 1.6 ? OK[4] + 8 + r() * 14 : OK[1] + r() * 16, _pp); if (_pp.y < 0.2) continue;
        if (r() < pk * 3.6 * v * dens) spawn(3, x, _pp.y - 0.04 * A, _pp.z, rs(0.6), 0.35 * vg * (0.4 + r()), -C * (0.8 + 0.15 * r()), 0.35 + A * (0.12 + 0.12 * r()), 0.55 + r() * 0.35, 0.85);
        if (r() < pk * 1.1 * v * dens) spawn(0, x, _pp.y - 0.05 * A, _pp.z, rs(0.9), vg * (0.2 + 0.4 * r()), -C * (0.7 + 0.3 * r()), 0.2 + A * (0.05 + 0.06 * r()), 0.45 + r() * 0.3, 0.6);
        if (r() < pk * 0.7 * v * dens) spawn(1, x, _pp.y + 0.2, _pp.z, rs(0.4), 0.6, -C * 0.5, 0.9 + A * 0.5, 1.8 + r() * 1.4, 0.24);
      }
    }
    // cuspida do tubo: o ar comprimido sai pela boca do tubo, na direção em que ele abre
    if (w.hollow >= 1 && w.mode !== 1 && w.e > w.land && w.e < 40) {
      spitT[i] -= dt;
      if (spitT[i] <= 0) {
        spitT[i] = 1.8 + Math.random() * 2.6;
        for (const dsg of w.mode === 2 ? [w.dir] : [-1, 1]) {
          let xm = null; for (let d = 0; d < 700; d += 1.5) { const x = w.x0 + dsg * d; if (Math.abs(x) > BH) break; if (brokenAge(w, x) < w.land * 0.62) { xm = x; break; } }
          if (xm === null || Math.abs(xm - cx) > 160) continue;
          const c = colW(i, xm), H = c.A; if (H < 1.6) continue;
          const zm = c.zc - 0.42 * c.L, v = 9 + H * 1.6;
          for (let k = 0; k < 16 * ql; k++) { const f = Math.random(); spawn(k % 3 ? 1 : 0, xm - dsg * f * 2, H * (0.25 + 0.3 * Math.random()), zm + rs(0.12 * H), dsg * v * (0.5 + 0.6 * f), rs(0.8) + 0.4, -C * 0.8 + rs(0.6), H * (0.18 + 0.2 * f), 0.8 + Math.random() * 0.8, 0.42); }
          if (S.mode === 'ride' && Math.abs(S.pos.x - xm) < 10 && Math.abs(S.pos.z - zm) < 5) { dropsT = Math.max(dropsT, 1.4); shakeT = Math.max(shakeT, 0.5); }
        }
      }
    }
  }
}

/* Areia e pontões de pedra */
const terrGeo = new THREE.PlaneGeometry(2 * BH + 400, 360, 300, 130); terrGeo.rotateX(-Math.PI / 2); terrGeo.translate(0, 0, 20);
{
  const p = terrGeo.attributes.position; const cols = new Float32Array(p.count * 3);
  const dry = new THREE.Color(0xe6cd98), wet = new THREE.Color(0xb39565), under = new THREE.Color(0x9c8a64), dune = new THREE.Color(0xd9c690),
    grass = new THREE.Color(0x7f8f4a), rock = new THREE.Color(0x6e6258), moss = new THREE.Color(0x5e7a3e), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = terrainH(x, z); p.setY(i, y);
    const ax = Math.abs(x);
    c.copy(dry);
    if (y < -0.2) c.lerp(wet, smooth(-0.2, -0.8, y));
    if (y < -0.3) c.copy(wet).lerp(under, smooth(-0.3, -2.5, y));
    if (z < -70) c.lerp(dune, smooth(-70, -100, z)).lerp(grass, smooth(-105, -150, z) * 0.75);
    const r = smooth(BH + 5, BH + 30, ax);
    if (r > 0) { const k = (Math.sin(x * 0.3) * Math.sin(z * 0.27) + 1) * 0.5; c.lerp(rock, r); if (y > 9) c.lerp(moss, smooth(9, 14, y) * (0.5 + 0.5 * k)); }
    const j = (hash1(i * 0.37) - 0.5) * 0.04; c.offsetHSL(0, 0, j);
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  terrGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  terrGeo.computeVertexNormals();
}
/* Areia molhada: um mapa guarda até onde a água chegou; a areia escurece e brilha e seca em ~30 s */
const WET_X = BH + 40, WET_Z = 140, WET_X0 = -(BH + 40), WET_Z0 = -40, WET_DX = 2, WET_DZ = 0.5;
const wetData = new Uint8Array(WET_X * WET_Z * 4);
const wetTex = new THREE.DataTexture(wetData, WET_X, WET_Z, THREE.RGBAFormat);
wetTex.magFilter = THREE.LinearFilter; wetTex.minFilter = THREE.LinearFilter; wetTex.needsUpdate = true;
const wetVal = new Float32Array(WET_X * WET_Z);
for (let zi = 0; zi < WET_Z; zi++) for (let xi = 0; xi < WET_X; xi++) { const z = WET_Z0 + (zi + 0.5) * WET_DZ; wetVal[zi * WET_X + xi] = z > SHORE - 4 ? 1 : 0; }
let wetCol = 0;
const runup = new Float32Array(WET_X).fill(SHORE);
const shineVal = new Float32Array(WET_X * WET_Z), markVal = new Float32Array(WET_X * WET_Z);
const runPrev = new Float32Array(WET_X).fill(SHORE), runDir = new Int8Array(WET_X);
function updateWet(dt) {
  // acha até onde a água subiu em parte das colunas a cada quadro
  for (let k = 0; k < 25; k++) {
    const xi = wetCol = (wetCol + 1) % WET_X; const x = WET_X0 + (xi + 0.5) * WET_DX;
    if (Math.abs(x) > BH + 10) { runup[xi] = 99; continue; }
    let z = SHORE + 10;
    while (z > WET_Z0 && waveAt(x, z, _lw).h > terrainH(x, z) + 0.01) z -= 0.5;
    // linha de espuma onde a língua parou e começou a voltar
    const dz = z - runPrev[xi];
    if (dz > 0.4 && runDir[xi] < 0 && runPrev[xi] < SHORE - 1) {
      const zi = Math.round((runPrev[xi] - WET_Z0) / WET_DZ);
      for (const o of [-1, 0, 1]) { const q = (zi + o) * WET_X + xi; if (zi + o >= 0 && zi + o < WET_Z) markVal[q] = Math.max(markVal[q], o ? 0.6 : 1); }
    }
    if (Math.abs(dz) > 0.2) runDir[xi] = dz > 0 ? 1 : -1;
    runPrev[xi] = z;
    runup[xi] = z;
  }
  const dry = dt / 40, dryShine = dt / 5, dryMark = dt / 30;
  for (let zi = 0; zi < WET_Z; zi++) {
    const z = WET_Z0 + (zi + 0.5) * WET_DZ;
    for (let xi = 0; xi < WET_X; xi++) {
      const i = zi * WET_X + xi;
      let v = wetVal[i], sh = shineVal[i], mk = markVal[i];
      if (z >= runup[xi]) { v = 1; sh = 1; mk *= 0.9; }
      else { v = Math.max(0, v - dry * (0.6 + 0.4 * v)); sh = Math.max(0, sh - dryShine); mk = Math.max(0, mk - dryMark); }
      wetVal[i] = v; shineVal[i] = sh; markVal[i] = mk;
      wetData[i * 4] = v * 255; wetData[i * 4 + 1] = sh * 255; wetData[i * 4 + 2] = mk * 255;
    }
  }
  wetTex.needsUpdate = true;
}
const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
terrainMat.onBeforeCompile = (sh) => {
  sh.uniforms.uWet = { value: wetTex };
  sh.vertexShader = `varying vec2 vWetUv;
` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 vWetUv = vec2((position.x + ${(BH + 40).toFixed(1)}) / ${(2 * BH + 80).toFixed(1)}, (position.z + 40.0) / 70.0);`);
  sh.fragmentShader = `uniform sampler2D uWet; varying vec2 vWetUv;
` + sh.fragmentShader
    .replace('#include <color_fragment>', `#include <color_fragment>
 vec4 wt = (vWetUv.x > 0.0 && vWetUv.x < 1.0 && vWetUv.y > 0.0 && vWetUv.y < 1.0) ? texture2D(uWet, vWetUv) : vec4(0.0);
 float wet = wt.r, shine = wt.g, mark = wt.b;
 diffuseColor.rgb *= mix(1.0, 0.56, wet); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.94, 0.97, 1.04), wet);
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.38, 0.32, 0.25), mark * 0.4);`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
 roughnessFactor = mix(roughnessFactor, 0.3, wet); roughnessFactor = mix(roughnessFactor, 0.05, shine * shine);`);
};
const terrain = new THREE.Mesh(terrGeo, terrainMat);
terrain.receiveShadow = true;
scene.add(terrain);

/* ---------- Objetos da praia ----------
   Tudo que é parado vira uma malha só (cor por vértice) e o que se repete é instanciado: antes só as palmeiras
   custavam mais de mil desenhos por quadro. */
const matCache = {};
const M = (hex, opts = {}) => { const k = hex + JSON.stringify(opts); return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.8, flatShading: true }, opts))); };
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (shadow) { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rn2 = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), u = x - xi, v = z - zi, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }; return lerp(lerp(h(xi, zi), h(xi + 1, zi), s), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), s), t); };
const fbm2 = (x, z, o = 5) => { let a = 0.5, r = 0; for (let i = 0; i < o; i++) { r += a * rn2(x, z); const q = x * 1.6 + z * 1.2 + 17.3; z = z * 1.6 - x * 1.2 + 5.1; x = q; a *= 0.5; } return r; };
// junta pedaços numa malha: cada pedaço traz geometria, cor (ou função que pinta o vértice) e posição
function Junta() { this.p = []; this.n = []; this.c = []; this.i = []; }
const _jm = new THREE.Matrix4(), _jn = new THREE.Matrix3(), _jv = new V3(), _jc = new THREE.Color();
Junta.prototype.poe = function (geo, cor, m) {
  const P = geo.attributes.position, N = geo.attributes.normal, b = this.p.length / 3; _jm.copy(m); _jn.getNormalMatrix(_jm);
  for (let k = 0; k < P.count; k++) {
    _jv.fromBufferAttribute(P, k); if (typeof cor === 'function') cor(_jv, _jc, k); else _jc.set(cor); this.c.push(_jc.r, _jc.g, _jc.b);
    _jv.applyMatrix4(_jm); this.p.push(_jv.x, _jv.y, _jv.z); _jv.fromBufferAttribute(N, k).applyMatrix3(_jn).normalize(); this.n.push(_jv.x, _jv.y, _jv.z);
  }
  if (geo.index) for (let k = 0; k < geo.index.count; k++) this.i.push(b + geo.index.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(b + k);
  return this;
};
Junta.prototype.geo = function () { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; };
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(sx, sy, sz));
const matProp = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const matPropD = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });

/* Palmeiras: tronco curvo com anéis e copa de folhas de verdade (nervura arqueada com folíolos caídos).
   Quatro modelos, instanciados, e o vento de verdade do jogo balança a copa. */
const matPalma = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
const palmaU = { uTime: { value: 0 }, uVento: { value: 0 } };
matPalma.onBeforeCompile = sh => {
  sh.uniforms.uTime = palmaU.uTime; sh.uniforms.uVento = palmaU.uVento;
  sh.vertexShader = 'uniform float uTime; uniform float uVento;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec3 b=instanceMatrix[3].xyz; float f=b.x*0.31+b.z*0.17, k=position.y*position.y*0.012, r=length(position.xz-vec2(0.0)); float v=abs(uVento);
      float o=sin(uTime*1.3+f)*0.5+sin(uTime*2.7+f*2.1)*0.25; transformed.z+=k*0.10*(uVento*0.9+o*(0.25+0.5*v)); transformed.x+=k*0.05*o*(0.3+0.6*v);
      float fl=smoothstep(5.5,8.0,position.y)*r; transformed.y+=fl*0.05*sin(uTime*(3.1+v*2.0)+f+position.x*2.3+position.z*1.9)*(0.35+v); transformed.z+=fl*0.06*uVento; }`);
};
function geoPalma(s) {
  seed = 991 + s * 77; const J = new Junta(), H = 8 + rnd() * 3.2, lz = 0.9 + rnd() * 1.6, lx = (rnd() - 0.5) * 2.2, at = t => new V3(lx * t * t, H * t, lz * t * t);
  // tronco
  const R = 22, S = 7, P = [], N = [], I = [];
  for (let i = 0; i <= R; i++) { const t = i / R, c = at(t), r = (0.2 - 0.075 * t + 0.13 * Math.exp(-t * 14)) * (1 + (i % 2 ? 0.07 : -0.03)); for (let k = 0; k < S; k++) { const a = k / S * TAU; P.push(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); N.push(Math.cos(a), 0.12, Math.sin(a)); if (i < R) { const p = i * S + k, q = i * S + (k + 1) % S; I.push(p, p + S, q, q, p + S, q + S); } } }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); tg.setIndex(I);
  J.poe(tg, (v, c, k) => { const i = (k / S) | 0; c.setHex(i % 2 ? 0x8b745a : 0x6d583f).offsetHSL(0, 0, (rn2(k * 1.7, s) - 0.5) * 0.06); }, mat4(0, 0, 0));
  const top = at(1);
  for (let i = 0; i < 5; i++) J.poe(new THREE.SphereGeometry(0.15, 6, 5), 0x6b4a24, mat4(top.x + Math.cos(i * 1.3) * 0.22, top.y - 0.2, top.z + Math.sin(i * 1.3) * 0.22, 0, 0, 0, 1, 1.25, 1));
  // copa
  const nf = 17;
  for (let f = 0; f < nf; f++) {
    const a = f * 2.39996 + rnd() * 0.3, velho = f / nf, L = 3.5 + rnd() * 0.9, sobe = lerp(1.15, -0.35, velho) + (rnd() - 0.5) * 0.25, cai = lerp(1.5, 2.1, rnd());
    const dir = new V3(Math.cos(a), 0, Math.sin(a)), lado = new V3(-dir.z, 0, dir.x), n = 13; const q = []; let el = sobe; const c = top.clone();
    for (let i = 0; i <= n; i++) { q.push([c.clone(), el]); el -= cai / n * (0.5 + i / n); c.addScaledVector(dir, Math.cos(el) * L / n); c.y += Math.sin(el) * L / n; }
    const p = [], nn = [], ix = [], cor = [], verde = [0x4f7d35, 0x5e8a3a, 0x446f33, 0x6d8f42][(rnd() * 4) | 0], seca = velho > 0.86;
    const pos = (v, no, hex, d) => { p.push(v.x, v.y, v.z); nn.push(no.x, no.y, no.z); _jc.setHex(hex).offsetHSL(0, 0, d); cor.push(_jc.r, _jc.g, _jc.b); return p.length / 3 - 1; };
    const hx = seca ? 0x9c8148 : verde;
    for (let i = 0; i < n; i++) {
      const [A, e0] = q[i], [B] = q[i + 1], cima = new V3(-dir.x * Math.sin(e0), Math.cos(e0), -dir.z * Math.sin(e0));
      const w = 0.035 * (1 - i / n) + 0.008, r0 = pos(A.clone().addScaledVector(lado, w), cima, 0x8a8f4a, 0), r1 = pos(A.clone().addScaledVector(lado, -w), cima, 0x8a8f4a, 0), r2 = pos(B.clone(), cima, 0x8a8f4a, 0); ix.push(r0, r1, r2);
      if (i < 1) continue;
      const t = i / n, len = 1.05 * Math.sin(Math.PI * Math.pow(t, 0.62) * 0.93 + 0.12) + 0.12;
      for (const sg of [-1, 1]) for (const m of [0.15, 0.65]) {
        const b0 = A.clone().lerp(B, m), b1 = A.clone().lerp(B, m + 0.42), al = len * (0.88 + rnd() * 0.2), fr = B.clone().sub(A).normalize();
        const pt = b0.clone().addScaledVector(lado, sg * al * 0.72).addScaledVector(fr, al * 0.55); pt.y -= al * (0.32 + 0.35 * t);
        const meio = b1.clone().lerp(pt, 0.45); meio.y += al * 0.07; const no = cima.clone().addScaledVector(lado, sg * 0.5).normalize();
        const k0 = pos(b0, no, hx, -0.05), k1 = pos(b1, no, hx, -0.02), k2 = pos(meio, no, hx, 0.03), k3 = pos(pt, no, hx, 0.07); ix.push(k0, k1, k2, k0, k2, k3);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setIndex(ix);
    J.poe(g, (v, c, k) => c.setRGB(cor[k * 3], cor[k * 3 + 1], cor[k * 3 + 2]), mat4(0, 0, 0));
  }
  return J.geo();
}
{
  const lug = [[], [], [], []]; seed = 7;
  for (let i = 0; i < 84; i++) { const x = -(BH - 12) + i * (2 * BH - 24) / 83 + (rnd() - 0.5) * 9, z = -47 - Math.pow(rnd(), 1.6) * 42; if (Math.abs(x) < 9 && z > -55) continue; lug[(rnd() * 4) | 0].push(mat4(x, terrainH(x, z) - 0.15, z, 0, (rnd() - 0.5) * 2.4, 0, 0.82 + rnd() * 0.36)); }
  lug.forEach((l, s) => { const m = new THREE.InstancedMesh(geoPalma(s), matPalma, l.length); l.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
}

/* Guarda-sóis, cadeiras, posto, quiosque e farol: tudo numa malha */
{
  const J = new Junta(), D = new Junta(); seed = 31;
  const caixa = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), em = (g, m) => new THREE.Matrix4().multiplyMatrices(g, m);
  const umbCols = [0xff7a59, 0x2fb8a8, 0xf2c14e, 0x3d6fb6, 0xd9506a];
  const guardaSol = (x, z, col) => {
    const g = mat4(x, terrainH(x, z), z, (rnd() - 0.5) * 0.24, rnd() * TAU, (rnd() - 0.5) * 0.24);
    J.poe(cil(0.028, 0.032, 2.6, 6), 0xe9e4d8, em(g, mat4(0, 1.3, 0))); J.poe(cil(0.01, 0.03, 0.14, 6), 0xe9e4d8, em(g, mat4(0, 2.68, 0)));
    // pano: 8 gomos, barriga de tecido e franja
    const G = 8, R = 5, p = [], n = [], ix = [], cs = []; const c1 = new THREE.Color(col), c2 = new THREE.Color(0xf6efe0);
    for (let a = 0; a < G; a++) for (let j = 0; j <= 4; j++) for (let r = 0; r <= R; r++) {
      const t = r / R, an = (a + j / 4) / G * TAU, barr = Math.sin(j / 4 * Math.PI), rr = 1.55 * t * (1 - 0.045 * barr * t), y = 2.62 - 0.62 * Math.pow(t, 1.7) + 0.05 * barr * t; p.push(Math.cos(an) * rr, y, Math.sin(an) * rr); const no = new V3(Math.cos(an) * 0.7 * t, 1, Math.sin(an) * 0.7 * t).normalize(); n.push(no.x, no.y, no.z); const c = a % 2 ? c2 : c1; cs.push(c.r, c.g, c.b);
      if (j < 4 && r < R) { const q = (a * 5 + j) * (R + 1) + r; ix.push(q, q + R + 1, q + 1, q + 1, q + R + 1, q + R + 2); }
    }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); pg.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); pg.setIndex(ix); D.poe(pg, (v, c, k) => c.setRGB(cs[k * 3], cs[k * 3 + 1], cs[k * 3 + 2]), g);
    // toalha ou cadeira de praia, alinhada com a areia
    const ox = x + 1.25, oz = z + 0.6, yy = terrainH(ox, oz), ry = rnd() * 1.2 - 0.6;
    if (rnd() < 0.5) { const tg = new THREE.PlaneGeometry(0.95, 1.9, 6, 12); tg.rotateX(-Math.PI / 2); D.poe(tg, (v, c) => { c.set(Math.sin(v.z * 16) > 0 ? col : 0xf6efe0); v.y += 0.02 + 0.02 * Math.sin(v.x * 7 + v.z * 5); }, mat4(ox, yy + 0.02, oz, 0, ry, 0)); }
    else { const k = mat4(ox, yy, oz, 0, ry + Math.PI, 0); for (const s of [-0.29, 0.29]) { J.poe(cil(0.016, 0.016, 0.95, 5), 0xd8d8d6, em(k, mat4(s, 0.55, -0.3, -0.42))); J.poe(cil(0.016, 0.016, 0.62, 5), 0xd8d8d6, em(k, mat4(s, 0.17, 0.1, 1.32))); J.poe(caixa(0.05, 0.02, 0.5), 0xcaa26c, em(k, mat4(s, 0.42, 0.02))); } D.poe(caixa(0.56, 0.02, 0.5), col, em(k, mat4(0, 0.17, 0.08, -0.1))); D.poe(caixa(0.56, 0.62, 0.02), col, em(k, mat4(0, 0.62, -0.33, -0.42))); }
  };
  for (let i = 0; i < 9; i++) guardaSol(-70 + i * 17 + (rnd() - 0.5) * 6, -30 - rnd() * 10, umbCols[i % 5]);
  for (const gx of [-290, -180, 170, 285]) for (let i = 0; i < 4; i++) guardaSol(gx + i * 15 + (rnd() - 0.5) * 6, -30 - rnd() * 10, umbCols[(i + 2) % 5]);
  const tabua = (hex, k = 0.05) => { const s = rnd() * 9; return (v, c) => c.set(hex).offsetHSL(0, 0, (rn2(v.x * 3 + s, v.y * 9 + v.z * 3) - 0.5) * k); };
  { // posto de salva-vidas
    const x = -24, z = -24, g = mat4(x, terrainH(x, z), z, 0, 0.15, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) J.poe(caixa(0.14, 3, 0.14), tabua(0xe8e3d5), em(g, mat4(sx * 0.95, 1.1, sz * 0.95, sz * -0.05, 0, sx * 0.05)));
    for (const s of [-1, 1]) { J.poe(caixa(0.07, 2.7, 0.07), 0xe8e3d5, em(g, mat4(s * 1.0, 1.35, 0, 0.72))); J.poe(caixa(0.07, 2.7, 0.07), 0xe8e3d5, em(g, mat4(0, 1.35, s * 1.0, 0, 0, 0.72))); }
    for (let i = 0; i < 11; i++) J.poe(caixa(0.28, 0.07, 3.3), tabua(0xdcd3bf, 0.1), em(g, mat4(-1.5 + i * 0.3, 2.62, 0.3)));
    for (let i = 0; i < 9; i++) J.poe(caixa(2.2, 0.17, 2.1), tabua(i % 2 ? 0xcf4636 : 0xd95544), em(g, mat4(0, 2.74 + i * 0.165, -0.2)));
    J.poe(caixa(1.7, 0.75, 0.04), 0x1e333f, em(g, mat4(0, 3.62, 0.87))); J.poe(caixa(0.04, 0.6, 1.1), 0x1e333f, em(g, mat4(1.11, 3.65, -0.1))); J.poe(caixa(0.04, 0.6, 1.1), 0x1e333f, em(g, mat4(-1.11, 3.65, -0.1)));
    for (const [px, py, pw, ph] of [[0, 4.02, 1.86, 0.07], [0, 3.22, 1.86, 0.07], [-0.9, 3.62, 0.07, 0.8], [0.9, 3.62, 0.07, 0.8], [0, 3.62, 0.05, 0.75]]) J.poe(caixa(pw, ph, 0.07), 0xf2eee2, em(g, mat4(px, py, 0.88)));
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) J.poe(caixa(0.36, 0.05, 3.1), tabua(0xe9e3d3, 0.08), em(g, mat4(s * (0.15 + i * 0.32), 4.78 - i * 0.13, -0.1, 0, 0, -s * 0.38)));
    J.poe(caixa(0.7, 0.07, 0.07), 0xf2eee2, em(g, mat4(0, 3.35, 1.9))); for (const s of [-1.55, 1.55]) { J.poe(caixa(0.07, 0.9, 0.07), 0xf2eee2, em(g, mat4(s, 3.05, 1.88))); J.poe(caixa(0.05, 0.06, 1.8), 0xf2eee2, em(g, mat4(s, 3.45, 1.0))); } J.poe(caixa(3.15, 0.06, 0.06), 0xf2eee2, em(g, mat4(0, 3.48, 1.88)));
    for (let i = 0; i < 11; i++) J.poe(caixa(0.9, 0.05, 0.22), tabua(0xdcd3bf, 0.1), em(g, mat4(0, 2.52 - i * 0.24, -1.6 - i * 0.27))); for (const s of [-0.48, 0.48]) J.poe(caixa(0.06, 0.12, 4.0), 0xe8e3d5, em(g, mat4(s, 1.28, -2.95, -0.727)));
    J.poe(cil(0.025, 0.03, 2.4, 6), 0xe8e3d5, em(g, mat4(1.0, 5.6, 0.6))); const bg = new THREE.PlaneGeometry(0.9, 0.55, 8, 2); D.poe(bg, (v, c) => { c.set(v.y > 0 ? 0xd9443a : 0xf2c14e); v.z += 0.09 * Math.sin(v.x * 7); }, em(g, mat4(1.47, 6.45, 0.6)));
    J.poe(new THREE.TorusGeometry(0.3, 0.07, 6, 16), (v, c) => c.set(Math.cos(Math.atan2(v.y, v.x) * 4) > 0 ? 0xf4efe4 : 0xe0533f), em(g, mat4(0.62, 3.05, 1.93)));
  }
  { // quiosque de sapê
    const x = 34, z = -44, g = mat4(x, terrainH(x, z), z, 0, -0.2, 0);
    for (let i = 0; i < 24; i++) J.poe(caixa(0.19, 1.15, 0.06), tabua(i % 3 ? 0x2f9a89 : 0x3aa796, 0.07), em(g, mat4(-2.2 + i * 0.191, 0.57, 1.5))); for (const s of [-1, 1]) J.poe(caixa(0.06, 2.4, 3), tabua(0x2c8f80), em(g, mat4(s * 2.25, 1.2, 0))); J.poe(caixa(4.5, 2.4, 0.06), tabua(0x2c8f80), em(g, mat4(0, 1.2, -1.5)));
    J.poe(caixa(4.9, 0.09, 0.7), tabua(0xb98a54, 0.1), em(g, mat4(0, 1.2, 1.65))); J.poe(caixa(4.2, 0.05, 0.35), 0xb98a54, em(g, mat4(0, 1.6, -1.3))); for (let i = 0; i < 13; i++) J.poe(cil(0.045, 0.05, 0.24, 6), [0x3d7a4a, 0xb5562f, 0xd8b04a, 0x5b7fae][i % 4], em(g, mat4(-1.8 + i * 0.3, 1.75, -1.3)));
    for (const a of [-2.25, 2.25]) for (const b of [-1.5, 1.5]) J.poe(cil(0.08, 0.1, 2.7, 7), 0x7d5f3e, em(g, mat4(a, 1.35, b)));
    for (let k = 0; k < 4; k++) { const rg = new THREE.ConeGeometry(3.9 - k * 0.85, 1.0 - k * 0.05, 40, 3, true); J.poe(rg, (v, c) => { const a = Math.atan2(v.z, v.x), f = rn2(a * 26 + k * 7, v.y * 2); if (v.y < -0.4) v.y -= 0.12 * f; c.set(0xbb9252).offsetHSL(0, 0, (f - 0.6) * 0.2); }, em(g, mat4(0, 2.95 + k * 0.42, 0, 0, 0, 0, 1, 1, 0.78))); }
    for (let i = 0; i < 4; i++) { const m = mat4(-1.7 + i * 1.1, 0, 2.6); J.poe(cil(0.22, 0.2, 0.05, 12), 0xb98a54, em(g, em(m, mat4(0, 0.75, 0)))); for (let a = 0; a < 3; a++) J.poe(cil(0.02, 0.025, 0.78, 5), 0x6e5233, em(g, em(m, mat4(Math.cos(a * 2.1) * 0.14, 0.37, Math.sin(a * 2.1) * 0.14, Math.sin(a * 2.1) * -0.14, 0, Math.cos(a * 2.1) * 0.14)))); }
  }
  { // farol no pontão da esquerda
    const x = -(BH + 55), z = 70, g = mat4(x, terrainH(x, z) - 0.8, z);
    J.poe(new THREE.CylinderGeometry(1.35, 2.7, 20, 28, 40), (v, c) => { c.set(((v.y + 10) / 3.35 | 0) % 2 ? 0xc94a3c : 0xefe9dc).offsetHSL(0, 0, (rn2(v.x * 3 + 9, v.y * 1.4) - 0.5) * 0.06); }, em(g, mat4(0, 10, 0)));
    J.poe(cil(3.1, 3.4, 0.9, 20), 0xa49b8c, em(g, mat4(0, 0.6, 0))); J.poe(cil(2.0, 1.5, 0.4, 24), 0x39454c, em(g, mat4(0, 20.1, 0))); J.poe(cil(1.05, 1.05, 1.9, 12), 0x2b3a44, em(g, mat4(0, 21.2, 0)));
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; J.poe(cil(0.03, 0.03, 0.9, 4), 0x39454c, em(g, mat4(Math.cos(a) * 1.9, 20.7, Math.sin(a) * 1.9))); } J.poe(new THREE.TorusGeometry(1.9, 0.04, 5, 28), 0x39454c, em(g, mat4(0, 21.15, 0, Math.PI / 2)));
    J.poe(new THREE.SphereGeometry(1.25, 20, 8, 0, TAU, 0, Math.PI / 2), 0xb8402f, em(g, mat4(0, 22.1, 0))); J.poe(new THREE.SphereGeometry(0.2, 8, 6), 0x39454c, em(g, mat4(0, 23.45, 0)));
    for (let i = 0; i < 4; i++) J.poe(caixa(0.5, 0.9, 0.12), 0x26353e, em(g, mat4(0, 3.5 + i * 4, 2.55 - i * 0.27, -0.06)));
    mesh(new THREE.CylinderGeometry(1.09, 1.09, 1.1, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }), x, terrainH(x, z) + 20.4, z, scene, false);
  }
  for (const [Q, mt] of [[J, matProp], [D, matPropD]]) { const m = mesh(Q.geo(), mt); m.frustumCulled = false; }
}

/* Pedras: quatro formas talhadas com ruído, instanciadas; molhadas e escuras embaixo */
{
  const forma = s => {
    const g = new THREE.IcosahedronGeometry(1, 2), P = g.attributes.position, cs = new Float32Array(P.count * 3), c = new THREE.Color(), v = new V3();
    const cortes = []; seed = 300 + s * 13; for (let i = 0; i < 9; i++) cortes.push([new V3(rnd() - 0.5, rnd() - 0.4, rnd() - 0.5).normalize(), 0.62 + rnd() * 0.24]);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); let r = 1; for (const [n, d] of cortes) { const k = v.dot(n); if (k > d) r = Math.min(r, d / k); } r *= 1 + (fbm2(v.x * 3 + s * 9, v.y * 3 + v.z * 2.3, 3) - 0.45) * 0.22; v.multiplyScalar(r); P.setXYZ(i, v.x, v.y, v.z);
      c.set(0x7a6d60).lerp(_jc.set(0x4c443d), smooth(0.25, -0.35, v.y)).offsetHSL(0, 0, (fbm2(v.x * 6 + 3, v.y * 9 + v.z * 5, 3) - 0.47) * 0.28); if (v.y > 0.35) c.lerp(_jc.set(0x8c8a62), (rn2(v.x * 5, v.z * 5 + s) > 0.55 ? 0.35 : 0)); cs.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.computeVertexNormals(); return g;
  };
  const L = [[], [], [], []]; seed = 77;
  for (let i = 0; i < 96; i++) { const side = i % 2 ? 1 : -1, z = -40 + rnd() * 205, x = side * (BH - 5 + rnd() * 42 + Math.max(0, z - 60) * 0.12), s = 1.4 + Math.pow(rnd(), 1.6) * 6.5; L[i % 4].push(mat4(x, terrainH(x, z) - s * 0.12, z, (rnd() - 0.5) * 0.5, rnd() * TAU, (rnd() - 0.5) * 0.5, s, s * (0.55 + rnd() * 0.4), s * (0.8 + rnd() * 0.5))); }
  for (let i = 0; i < 80; i++) { const x = -BH + rnd() * 2 * BH, z = -13 - Math.pow(rnd(), 2) * 16, s = 0.08 + Math.pow(rnd(), 2) * 0.4; L[i % 4].push(mat4(x, terrainH(x, z) + s * 0.1, z, 0, rnd() * TAU, 0, s * 1.2, s * 0.7, s)); }
  const mt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  L.forEach((l, s) => { const m = new THREE.InstancedMesh(forma(s), mt, l.length); l.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
}

/* Morros: relevo de verdade, domos de pedra com mata por cima, e a serra atrás da praia */
const matMorro = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
matMorro.onBeforeCompile = sh => {
  sh.vertexShader = 'varying vec3 vMorro; varying vec3 vMorroN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMorro=position; vMorroN=normal;');
  sh.fragmentShader = `varying vec3 vMorro; varying vec3 vMorroN;
    float mh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float mn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y); }
  ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    { float mata=smoothstep(0.40,0.62,vMorroN.y); vec2 q=vec2(vMorro.x,vMorro.z*0.55-vMorro.y*1.15); float a=mn(q*0.16), b=mn(q*0.42+7.0); diffuseColor.rgb*=mix(0.70+0.34*mn(vec2(q.x*0.22,vMorro.y*0.05))+0.26*mn(q*0.5),0.34+0.62*a+0.62*b*b+0.3*mn(q*1.1),mata); }`)
    // o ar entre a câmera e o morro clareia, mas o morro não some
    .replace('#include <fog_fragment>', `float ar=smoothstep(fogNear,fogFar*1.9,fogDepth)*0.80; gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(0.80,0.84,0.93),ar);`);
};
{
  const cria = (cx, cz, w, d, nx, nz, alt) => {
    const g = new THREE.PlaneGeometry(w, d, nx, nz); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, alt(P.getX(i), P.getZ(i)) - 5);
    g.computeVertexNormals(); const N = g.attributes.normal, cs = new Float32Array(P.count * 3), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = fbm2(x * 0.02, z * 0.02 + y * 0.01, 3); const mt = smooth(0.42, 0.66, N.getY(i) + (fbm2(x * 0.045 + 7, z * 0.045 + y * 0.02, 4) - 0.45) * 0.75); c.set(0x6f665c).offsetHSL(0, 0, (k - 0.5) * 0.16).lerp(_jc.set(0x3d4b2e).offsetHSL((k - 0.45) * 0.05, -0.05, (k - 0.45) * 0.14), mt); N.setX(i, N.getX(i)); if (y < 3) c.lerp(_jc.set(0x5b5048), smooth(3, -1, y)); cs.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); const m = new THREE.Mesh(g, matMorro); scene.add(m); return m;
  };
  const domo = (x, z, cx, cz, rx, rz, h, p = 2.6) => { const r = Math.hypot((x - cx) / rx, (z - cz) / rz); return r > 1 ? 0 : h * Math.pow(1 - Math.pow(r, p), 1.25); };
  const rug = (x, z) => 0.66 + 0.68 * fbm2(x * 0.013 + 40, z * 0.013, 6), veia = (x, z) => 0.80 + 0.34 * Math.pow(1 - Math.abs(fbm2(x * 0.021 + 3, z * 0.012 + 9, 5) * 2 - 0.95), 2);
  const E = BH;
  cria(-(E + 250), 150, 460, 330, 92, 66, (x, z) => Math.max(domo(x, z, -(E + 235), 165, 118, 96, 92, 3.2), domo(x, z, -(E + 330), 120, 150, 120, 62), domo(x, z, -(E + 140), 120, 95, 80, 34)) * rug(x, z) * veia(x, z));
  cria(E + 260, 130, 480, 330, 92, 66, (x, z) => Math.max(domo(x, z, E + 205, 135, 105, 90, 58), domo(x, z, E + 320, 120, 150, 120, 108, 3), domo(x, z, E + 110, 105, 80, 70, 26)) * rug(x, z) * veia(x, z));
  cria(-(E + 560), 560, 620, 260, 80, 34, (x, z) => Math.max(domo(x, z, -(E + 470), 560, 190, 110, 96), domo(x, z, -(E + 640), 560, 200, 110, 142, 3)) * rug(x * 0.8, z));
  cria(E + 620, 640, 700, 260, 84, 32, (x, z) => Math.max(domo(x, z, E + 500, 640, 170, 110, 88), domo(x, z, E + 660, 640, 150, 110, 156, 3.4), domo(x, z, E + 830, 640, 160, 110, 104)) * rug(x * 0.8, z));
  // serra atrás da praia, a vista de quem está no mar
  cria(0, -330, 2 * E + 900, 400, 190, 44, (x, z) => { const s = smooth(-140, -255, z) * smooth(-530, -420, z), cr = 30 + 74 * fbm2(x * 0.0052 + 3, 0.5, 4) + 40 * Math.max(0, Math.sin(x * 0.0071 + 1.1)); return s * cr * rug(x, z) * veia(x, z) + 4; });
}

/* Nuvens: um mapa de ruído feito na carga, lido no céu em duas alturas; a borda voltada para o sol acende */
{
  const n = 256, d = new Uint8Array(n * n * 4), per = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => { const q = Math.sin(((a % p) + p) % p * 127.1 + ((b % p) + p) % p * 311.7 + p * 3.1) * 43758.5453; return q - Math.floor(q); }; return lerp(lerp(h(xi, yi), h(xi + 1, yi), s), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), s), t); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 0.5, f = 0, b = 0; for (let o = 0; o < 6; o++) { const p = 4 << o; const w = per(x / n * p, y / n * p, p); f += a * w; b += a * Math.abs(w * 2 - 1); a *= 0.5; } const i = (y * n + x) * 4; d[i] = clamp((f - 0.27) / 0.44, 0, 1) * 255; d[i + 1] = clamp((1 - b - 0.38) / 0.42, 0, 1) * 255; d[i + 2] = per(x / n * 3, y / n * 3, 3) * 255; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; skyU.uNuv.value = t;
}
/* Gaivotas: asa em dois ossos, corpo afilado */
const gulls = [];
for (let i = 0; i < 9; i++) {
  const g = new THREE.Group(), wm = M(0xf4f1ea, { side: THREE.DoubleSide, flatShading: false }), pt = M(0x5a5f63, { side: THREE.DoubleSide, flatShading: false });
  const asa = (a, b, c, d) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); q.computeVertexNormals(); return q; };
  const lado = sg => { const w = new THREE.Group(), e = new THREE.Group(); mesh(asa([0, 0, 0.13], [0.42 * sg, 0.02, 0.17], [0.42 * sg, 0.02, -0.07], [0, 0, -0.13]), wm, 0, 0, 0, w, false); e.position.set(0.42 * sg, 0.02, 0); w.add(e); mesh(asa([0, 0, 0.17], [0.42 * sg, -0.01, 0.03], [0.42 * sg, -0.01, -0.04], [0, 0, -0.07]), wm, 0, 0, 0, e, false); mesh(asa([0.42 * sg, -0.01, 0.03], [0.62 * sg, -0.02, -0.12], [0.6 * sg, -0.02, -0.13], [0.42 * sg, -0.01, -0.04]), pt, 0, 0, 0, e, false); w.userData.e = e; g.add(w); return w; };
  const wl = lado(1), wr = lado(-1); const co = mesh(new THREE.SphereGeometry(0.09, 8, 6), wm, 0, 0, 0, g, false); co.scale.set(0.9, 0.85, 3); const bi = mesh(new THREE.ConeGeometry(0.02, 0.09, 5), M(0xe2a53a), 0, 0, 0.3, g, false); bi.rotation.x = Math.PI / 2;
  g.userData = { wl, wr, r: 30 + rnd() * 50, cx: -60 + rnd() * 120, cz: 20 + rnd() * 80, y: 14 + rnd() * 12, sp: 0.12 + rnd() * 0.1, ph: rnd() * TAU };
  scene.add(g); gulls.push(g);
}

/* Pranchas de verdade: contorno, curva de fundo (rocker), borda, rabeta e quilhas próprias de cada tipo.
   w: meia largura ao longo da prancha, da rabeta (0) ao bico (1). */
const FORMAS = {
  short: { L: 1.92, w: [[0, 0.135], [0.012, 0.158], [0.08, 0.186], [0.25, 0.232], [0.5, 0.25], [0.7, 0.222], [0.85, 0.148], [0.94, 0.078], [0.985, 0.028], [1, 0]], esp: 0.062, bico: 0.15, rab: 0.045, conc: 0.007, quilhas: [[0, -0.86, 0.1, 0], [0.155, -0.66, 0.112, 0.1], [-0.155, -0.66, 0.112, -0.1]], pad: 1 },
  long: { L: 2.8, w: [[0, 0.13], [0.01, 0.165], [0.06, 0.205], [0.22, 0.262], [0.5, 0.285], [0.75, 0.268], [0.88, 0.222], [0.95, 0.152], [0.985, 0.084], [1, 0]], esp: 0.076, bico: 0.13, rab: 0.05, conc: 0.004, quilhas: [[0, -1.12, 0.21, 0], [0.16, -0.92, 0.075, 0.08], [-0.16, -0.92, 0.075, -0.08]], pad: 0 },
  gun: { L: 2.6, w: [[0, 0], [0.012, 0.028], [0.06, 0.078], [0.18, 0.152], [0.36, 0.212], [0.56, 0.235], [0.74, 0.2], [0.88, 0.12], [0.96, 0.05], [1, 0]], esp: 0.074, bico: 0.2, rab: 0.05, conc: 0.004, quilhas: [[0, -1.12, 0.125, 0], [0.105, -0.86, 0.125, 0.09], [-0.105, -0.86, 0.125, -0.09]], pad: 1 },
  body: { L: 1.08, w: [[0, 0.235], [0.03, 0.248], [0.3, 0.278], [0.6, 0.285], [0.82, 0.25], [0.95, 0.188], [0.985, 0.165], [1, 0.15]], esp: 0.058, bico: 0.05, rab: 0.0, conc: 0, quilhas: [], pad: 0, quadrada: 1 }
};
const geoPrancha = {};
function curvaW(f, t) {   // interpolação suave dos pontos do contorno
  const w = f.w; let i = 0; while (i < w.length - 2 && t > w[i + 1][0]) i++;
  const a = w[Math.max(i - 1, 0)], b = w[i], c = w[i + 1], d = w[Math.min(i + 2, w.length - 1)], h = c[0] - b[0], k = clamp((t - b[0]) / h, 0, 1);
  const mb = (c[1] - a[1]) / Math.max(c[0] - a[0], 1e-4), mc = (d[1] - b[1]) / Math.max(d[0] - b[0], 1e-4), k2 = k * k, k3 = k2 * k;
  return Math.max(0, (2 * k3 - 3 * k2 + 1) * b[1] + (k3 - 2 * k2 + k) * h * clamp(mb, -6, 6) + (-2 * k3 + 3 * k2) * c[1] + (k3 - k2) * h * clamp(mc, -6, 6));
}
function perfilPrancha(f, t) {   // altura do deck no meio e espessura
  const nz = Math.max(0, (t - 0.42) / 0.58), tz = Math.max(0, (0.3 - t) / 0.3), rk = f.bico * Math.pow(nz, 2.7) + f.rab * tz * tz;
  const e = f.quadrada ? f.esp : f.esp * Math.pow(clamp(1 - Math.pow(Math.abs(t - 0.5) / 0.5, 3.2), 0, 1), 0.55) + 0.012;
  return [rk, e];
}
function geoDaPrancha(tipo) {
  if (geoPrancha[tipo]) return geoPrancha[tipo];
  const f = FORMAS[tipo], NT = 54, NS = 12, P = [], U = [], F = [];
  const lado = (cima) => {
    const o = P.length / 3;
    for (let i = 0; i <= NT; i++) {
      let t = i / NT; t = 0.5 - 0.5 * Math.cos(Math.PI * t); t = lerp(i / NT, t, 0.85);
      const w = Math.max(curvaW(f, t), 0.0012), [rk, e] = perfilPrancha(f, t), z = (t - 0.5) * f.L, cre = f.quadrada && t < 0.12 ? (1 - t / 0.12) : 0;
      for (let k = 0; k <= NS; k++) {
        const s = -1 + 2 * k / NS, a = Math.sin(s * Math.PI / 2), x = a * w, q = Math.abs(a);
        // deck abaulado, borda redonda um pouco abaixo do meio, fundo reto com leve concavidade
        const top = f.quadrada ? 1 - Math.pow(q, 26) : Math.pow(1 - Math.pow(q, 2.6), 0.62), fun = f.quadrada ? Math.pow(q, 26) * 0.9 : Math.pow(q, 5);
        const yc = rk + 0.045, borda = yc - e * 0.66;
        const y = cima ? borda + (yc - borda) * top : borda - (e * 0.34) * (1 - fun) + (f.conc * (1 - q * q) * smooth(0.05, 0.3, t) * smooth(1, 0.7, t));
        P.push(x, y, z + cre * 0.05 * (1 - Math.pow(a, 2)) * 1.0); U.push((cima ? 0 : 0.5) + 0.25 * (1 + (cima ? a : -a) * w / 0.3), t);
      }
    }
    for (let i = 0; i < NT; i++) for (let k = 0; k < NS; k++) { const a = o + i * (NS + 1) + k, b = a + NS + 1; if (cima) F.push(a, b, a + 1, a + 1, b, b + 1); else F.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  lado(true); lado(false);
  const n1 = P.length / 3 / 2, g = new THREE.BufferGeometry();
  if (tipo === 'body' || tipo === 'short' || tipo === 'long') { // rabeta reta: fecha a parede de trás
    for (let k = 0; k < NS; k++) F.push(k, k + 1, n1 + k, k + 1, n1 + k + 1, n1 + k); for (let k = 0; k < NS; k++) { const a = NT * (NS + 1) + k; if (tipo === 'body') F.push(a, n1 + a, a + 1, a + 1, n1 + a, n1 + a + 1); }
  }
  // quilhas: lâmina inclinada para trás, com a ponta virada
  for (const [qx, qz, qh, inc] of f.quilhas) {
    const [rk] = perfilPrancha(f, qz / f.L + 0.5), y0 = rk + 0.045 - f.esp + 0.012, M = 7, o = P.length / 3;
    for (let sd = 0; sd < 2; sd++) for (let i = 0; i <= M; i++) { const h = i / M, bz = qz + qh * 0.62 - qh * 1.05 * Math.pow(h, 1.5) * 0.9, fz = qz - qh * 0.42 - qh * (0.75 * h * h - 0.18 * Math.sin(h * Math.PI)); const esp = 0.0055 * (1 - h * 0.8), x = qx + inc * h * qh * 1.1;
      P.push(x, y0 - h * qh, bz - (h > 0.98 ? qh * 0.1 : 0), x + (sd ? esp : -esp), y0 - h * qh, lerp(bz, fz, 0.35), x, y0 - h * qh, fz); for (let q = 0; q < 3; q++) U.push(0.985, 0.02); }
    for (let sd = 0; sd < 2; sd++) for (let i = 0; i < M; i++) for (let q = 0; q < 2; q++) { const a = o + sd * (M + 1) * 3 + i * 3 + q, b = a + 3; if (sd) F.push(a, a + 1, b, a + 1, b + 1, b); else F.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(F); g.computeVertexNormals();
  return geoPrancha[tipo] = g;
}
/* A pintura é desenhada num canvas: deck de um lado, fundo do outro, com longarina, faixas à mão, parafina, antiderrapante e assinatura. */
const texPrancha = {};
function pinturaPrancha(tipo, pk) {
  const key = tipo + pk; if (texPrancha[key]) return texPrancha[key];
  const P = paintDef(pk), f = FORMAS[tipo], cv = document.createElement('canvas'), W_ = 512, H_ = 1024; cv.width = W_; cv.height = H_; const c = cv.getContext('2d'), hx = v => '#' + v.toString(16).padStart(6, '0');
  const rnd = (() => { let q = hashStr(key) >>> 0; return () => (q = (q * 1664525 + 1013904223) >>> 0) / 4294967296; })();
  const X = (m, lado) => (lado ? W_ * 0.75 - m / 0.3 * W_ * 0.25 : W_ * 0.25 + m / 0.3 * W_ * 0.25), Y = t => H_ * (1 - t);   // a textura da three é virada: v=1 em cima
  for (const lado of [0, 1]) {
    c.save(); c.beginPath(); c.rect(lado * W_ / 2, 0, W_ / 2, H_); c.clip();
    c.fillStyle = hx(P.deck); c.fillRect(lado * W_ / 2, 0, W_ / 2, H_);
    const faixa = (m0, m1, cor, t0 = 0, t1 = 1, bal = 0.004) => { c.fillStyle = cor; c.beginPath(); const N = 40; for (let i = 0; i <= N; i++) { const t = lerp(t0, t1, i / N); c.lineTo(X(m0(t) + Math.sin(t * 23 + m0(0) * 90) * bal, lado), Y(t)); } for (let i = N; i >= 0; i--) { const t = lerp(t0, t1, i / N); c.lineTo(X(m1(t) + Math.sin(t * 19 + 2) * bal, lado), Y(t)); } c.fill(); };
    const w = t => curvaW(f, clamp(t, 0, 1));
    if (tipo === 'body') { faixa(() => -0.3, () => 0.3, hx(P.rail)); faixa(t => -w(t) + 0.03, t => w(t) - 0.03, hx(P.deck), 0.03, 0.97); if (lado) { faixa(() => -0.3, () => 0.3, hx(P.stripe)); faixa(() => -0.09, () => -0.05, hx(P.deck)); faixa(() => 0.05, () => 0.09, hx(P.deck)); } }
    else if (tipo === 'long') { faixa(t => w(t) - 0.062, () => 0.32, hx(P.rail)); faixa(() => -0.32, t => -w(t) + 0.062, hx(P.rail)); faixa(t => w(t) - 0.074, t => w(t) - 0.068, hx(P.stripe)); faixa(t => -w(t) + 0.068, t => -w(t) + 0.074, hx(P.stripe)); faixa(() => -0.045, () => -0.012, hx(P.stripe)); faixa(() => 0.012, () => 0.045, hx(P.stripe)); }
    else if (tipo === 'gun') { faixa(() => -0.32, () => 0.32, hx(P.rail), 0.66, 1); faixa(() => -0.32, () => 0.32, hx(P.stripe), 0.62, 0.65); faixa(() => -0.32, () => 0.32, hx(P.rail), 0, 0.2); faixa(() => -0.32, () => 0.32, hx(P.stripe), 0.21, 0.24); }
    else { faixa(t => lerp(-0.34, 0.12, t) + 0.05 * Math.sin(t * 5), t => lerp(-0.2, 0.34, t) + 0.05 * Math.sin(t * 5 + 0.4), hx(P.rail), lado ? 0.05 : 0.42, 1); faixa(t => lerp(-0.4, 0.07, t) + 0.05 * Math.sin(t * 5), t => lerp(-0.365, 0.1, t) + 0.05 * Math.sin(t * 5), hx(P.stripe), lado ? 0.05 : 0.42, 1); faixa(() => -0.32, () => 0.32, hx(P.stripe), 0.93, 1); }
    if (tipo !== 'body') { c.fillStyle = 'rgba(96,62,34,.55)'; c.fillRect(X(-0.0028, lado) - (lado ? 2 : 0), 0, 2.4, H_); }
    // assinatura
    c.save(); c.translate(X(tipo === 'long' ? 0.12 : 0.09, lado), Y(lado ? 0.42 : tipo === 'body' ? 0.7 : 0.6)); c.rotate(-Math.PI / 2); c.scale(lado ? 1 : 1, 1.7 * 1.92 / f.L); c.font = 'italic 700 23px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = pk === 'noite' ? '#ffd166' : '#23394a'; c.globalAlpha = 0.85; c.fillText('Maré Dourada', 0, 0); c.restore();
    if (!lado) {
      if (f.pad) { const y0 = Y(0.27), y1 = Y(0.085), x0 = X(-0.125, 0), x1 = X(0.125, 0); c.fillStyle = '#20272c'; c.beginPath(); c.moveTo(x0 + 6, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 14, x1 - 6, y0); c.lineTo(x1, y1); c.lineTo(x0, y1); c.fill(); c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 1.5; for (let i = 0; i < 34; i++) { c.beginPath(); c.moveTo(x0, y0 + i * 7 - 40); c.lineTo(x1, y0 + i * 7); c.moveTo(x1, y0 + i * 7 - 40); c.lineTo(x0, y0 + i * 7); if (y0 + i * 7 - 40 > y0 - 4 && y0 + i * 7 < y1) c.stroke(); } c.fillStyle = '#20272c'; c.fillRect(X(-0.006, 0), y0 - 8, 3, y1 - y0 + 8); c.fillStyle = '#12171b'; c.fillRect(x0, y1 - 10, x1 - x0, 10); }
      if (tipo !== 'body') for (let i = 0; i < 900; i++) { const t = f.pad ? 0.3 + rnd() * 0.42 : 0.12 + rnd() * 0.78, m = (rnd() * 2 - 1) * w(t) * 0.72; c.fillStyle = `rgba(${pk === 'noite' ? '210,220,225' : '255,255,255'},${0.12 + rnd() * 0.35})`; c.beginPath(); c.ellipse(X(m, 0), Y(t), 1.2 + rnd() * 2, 1 + rnd() * 1.4, 0, 0, 7); c.fill(); }   // parafina
      c.fillStyle = '#15191c'; c.beginPath(); c.ellipse(X(0, 0), Y(0.055), 4, 5, 0, 0, 7); c.fill();                                        // copinho da cordinha
    }
    c.restore();
  }
  c.fillStyle = '#1c2a33'; c.fillRect(W_ - 20, H_ - 60, 20, 60);                                    // cor das quilhas
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return texPrancha[key] = t;
}
function makeBoard() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0 });
  const m = new THREE.Mesh(geoDaPrancha('short'), mat); m.castShadow = true; m.receiveShadow = true; g.add(m);
  g.userData.malha = m; g.userData.mat = mat; return g;
}
/* ---------- Surfista ----------
   O corpo é esculpido em barro digital (estudio/surfista.py) e veste as juntas do jogo como uma pele só. Além das 11
   juntas da pose, há juntas de apoio que dobram pela metade (cintura, pescoço, ombros, quadris, joelhos, cotovelos),
   para a pele não amassar, e os tornozelos, que deixam o pé chapado na prancha. */
const SF = window.SURFISTA, geoSurf = {};
const VISUAIS = [
  { nome: 'Caio', d: 'cabelo queimado de sol', quem: 'ele', pele: 0xc68a5e, cabelo: 0xa87840 }, { nome: 'Lia', d: 'cabelo castanho', quem: 'ela', pele: 0xb87750, cabelo: 0x3a2216 }, { nome: 'Dudu', d: 'cabelo preto', quem: 'ele', pele: 0x7d4e32, cabelo: 0x1c120d },
  { nome: 'Nina', d: 'cabelo dourado', quem: 'ela', pele: 0xe0ab84, cabelo: 0xb98a4a }, { nome: 'Rafa', d: 'cabelo castanho', quem: 'ele', pele: 0xdba27a, cabelo: 0x5a3820 }, { nome: 'Jana', d: 'cabelo preto', quem: 'ela', pele: 0x8a5638, cabelo: 0x1e1410 }
];
function geoDoSurfista(q) {
  if (geoSurf[q]) return geoSurf[q];
  const d = SF[q], P = b64(d.P, Uint16Array), pos = new Float32Array(d.n * 3); for (let i = 0; i < pos.length; i++) pos[i] = P[i] * d.e[i % 3] + d.lo[i % 3];
  const g = new THREE.BufferGeometry(), N = b64(d.N, Int8Array), C_ = b64(d.C), nor = new Float32Array(d.n * 3), col = new Float32Array(d.n * 3), tin = new Float32Array(d.n);
  for (let i = 0; i < d.n; i++) { for (let k = 0; k < 3; k++) { nor[i * 3 + k] = N[i * 3 + k] / 127; col[i * 3 + k] = C_[i * 4 + k] / 255; } tin[i] = C_[i * 4 + 3]; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('tinta', new THREE.BufferAttribute(tin, 1));
  const w = b64(d.W), W_ = new Float32Array(w.length); for (let i = 0; i < w.length; i++) W_[i] = w[i] / 255;
  g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(b64(d.I)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W_, 4)); g.setIndex(new THREE.BufferAttribute(b64(d.F, Uint16Array), 1));
  return geoSurf[q] = g;
}
function matDoSurfista(cores) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, skinning: true, roughness: 0.62, metalness: 0 }), u = m.userData.u = { uTinta: { value: [new THREE.Color(0xffffff), ...cores.map(c => new THREE.Color(c))] }, uMolhado: { value: 0 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute float tinta; varying float vTinta;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTinta=tinta;');
    sh.fragmentShader = 'uniform vec3 uTinta[5]; uniform float uMolhado; varying float vTinta;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n int ti=int(vTinta+0.5); vec3 tc=ti==0?uTinta[0]:ti==1?uTinta[1]:ti==2?uTinta[2]:ti==3?uTinta[3]:uTinta[4]; diffuseColor.rgb*=tc; if(ti!=0&&ti!=3) diffuseColor.rgb*=1.0-0.32*uMolhado;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(vTinta<0.5?0.3:vTinta<2.5?0.85:vTinta<3.5?0.58:0.5, vTinta<0.5?0.12:vTinta<2.5?0.45:0.27, uMolhado);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float bd=pow(1.0-max(dot(normalize(vViewPosition),normal),0.0),3.0); totalEmissiveRadiance+=diffuseColor.rgb*(vTinta>2.5&&vTinta<3.5?vec3(0.30,0.13,0.08):vec3(0.10))*bd;');   // a luz entra na pele nas beiradas
  };
  return m;
}
const CHARS = new Set();
const _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _va = new V3(), _vb = new V3();
function makeChar(roupa = 0xff6f4f, roupa2 = 0xffd166, op = {}) {
  const vis = op.vis || VISUAIS[0], root = new THREE.Group(), J = {}, B = {}, osso = (n, pai, x, y, z) => { const b = new THREE.Bone(); b.position.set(x, y, z); pai.add(b); B[n] = b; return b; };
  osso('hips', root, 0, 0.95, 0); osso('spine', B.hips, 0, 0.1, 0); osso('head', B.spine, 0, 0.52, 0);
  for (const [k, s] of [['L', 1], ['R', -1]]) {
    osso('sh' + k, B.spine, 0.235 * s, 0.45, 0); osso('el' + k, B['sh' + k], 0, -0.3, 0); osso('wr' + k, B['el' + k], 0, -0.262, 0);
    osso('hip' + k, B.hips, 0.095 * s, -0.03, 0); osso('kn' + k, B['hip' + k], 0, -0.44, 0); osso('an' + k, B['kn' + k], 0, -0.395, -0.012);
    osso('mS' + k, B.spine, 0.235 * s, 0.45, 0); osso('mH' + k, B.hips, 0.095 * s, -0.03, 0); osso('mK' + k, B['hip' + k], 0, -0.44, 0); osso('mE' + k, B['sh' + k], 0, -0.3, 0);
  }
  osso('mSp', B.hips, 0, 0.1, 0); osso('mHd', B.spine, 0, 0.52, 0);
  for (const n of ['hips', 'spine', 'head', 'shL', 'elL', 'shR', 'elR', 'hipL', 'knL', 'hipR', 'knR']) J[n] = B[n];
  const ch = { B, J, pe: 1, molhado: 0 }; root.userData.ch = ch; root.userData.J = J;
  // pose em que foi esculpido: braços a 40°
  B.shL.rotation.z = SF.abre; B.shR.rotation.z = -SF.abre; charFix(ch, true); root.updateMatrixWorld(true);
  const ossos = SF.ossos.map(n => B[n]), sk = new THREE.Skeleton(ossos);
  const mat = matDoSurfista([roupa, roupa2, vis.pele, vis.cabelo]), m = new THREE.SkinnedMesh(geoDoSurfista(vis.quem + (op.leve ? '_leve' : '')), mat);
  m.bind(sk, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = true; root.add(m); ch.m = m; ch.mat = mat;
  CHARS.add(ch); ch.root = root; B.shL.rotation.z = 0.08; B.shR.rotation.z = -0.08; charFix(ch);
  return root;
}
// juntas de apoio: metade do giro, e os pés chapados no chão ou na prancha
const _qI = new THREE.Quaternion();
function charFix(ch, escultura) {
  const B = ch.B, meio = (m, q) => m.quaternion.copy(_qI).slerp(q, 0.5);
  meio(B.mSp, B.spine.quaternion); meio(B.mHd, B.head.quaternion);
  for (const k of ['L', 'R']) {
    meio(B['mS' + k], B['sh' + k].quaternion); meio(B['mH' + k], B['hip' + k].quaternion); meio(B['mK' + k], B['kn' + k].quaternion); meio(B['mE' + k], B['el' + k].quaternion);
    if (escultura) continue;
    // tornozelo: desfaz a inclinação da perna até o limite da junta (~50°) e deixa o pé apontar para onde a perna aponta
    _qa.copy(B.hips.quaternion).multiply(B['hip' + k].quaternion).multiply(B['kn' + k].quaternion);
    _va.set(0, 1, 0).applyQuaternion(_qb.copy(_qa).invert());                       // "para cima" visto da canela
    _q0.setFromUnitVectors(_vb.set(0, 1, 0), _va); const a = 2 * Math.acos(clamp(Math.abs(_q0.w), 0, 1)), lim = 0.95;
    _q1.copy(_qI).slerp(_q0, (a > lim ? lim / a : 1) * ch.pe);
    if (ch.pe < 1) _q1.multiply(_q0.setFromAxisAngle(_vb.set(1, 0, 0), 0.75 * (1 - ch.pe)));   // deitado: ponta do pé esticada
    B['an' + k].quaternion.slerp(_q1, ch.suave || 1);
  }
  if (ch.mat) ch.mat.userData.u.uMolhado.value = ch.molhado;
}

/* ---------- Pranchas ----------
   Cada prancha muda a física: tamanho (rema mais rápido e pega onda mais cedo), quanto vira, velocidade máxima e o
   quanto aguenta erro na curva. Onda grande exige mais velocidade na remada para entrar (a parede anda mais rápido que
   você), então no Canhão a Gun faz diferença, como no mar de verdade. */
const BOARDS = {
  short: { name: 'Pranchinha', desc: 'curva fechada e manobras rápidas, para ondas normais', len: 1.0, wid: 1.0, paddle: 1.0, catchV: 2.6, turn: 1.0, vmax: 18, tol: 1.0, moveK: 1.0, c0: 0.15, c1: 0.015, grip: 5.0, hold: 38 },
  long:  { name: 'Long', desc: 'rema rápido e pega até marola; curva aberta; dá para andar no bico', len: 1.5, wid: 1.12, paddle: 1.3, catchV: 1.9, turn: 0.68, vmax: 15, tol: 1.25, moveK: 0.8, c0: 0.10, c1: 0.021, grip: 4.2, hold: 30 },
  gun:   { name: 'Gun', desc: 'prancha de onda grande: rema forte, é estável e corre muito', len: 1.32, wid: 0.95, paddle: 1.38, catchV: 2.3, turn: 0.78, vmax: 23, tol: 1.4, moveK: 0.9, c0: 0.14, c1: 0.010, grip: 5.2, hold: 42 },
  // bodyboard: você surfa deitado. Curta, larga e grossa; pega onda fácil, cabe em qualquer tubo (está colado na água)
  body:  { name: 'Bodyboard', desc: 'surf deitado: pega onda fácil, cabe em tubo pequeno, faz rollo e 360', len: 0.56, wid: 1.32, thick: 1.9, paddle: 1.15, catchV: 2.0, turn: 1.3, vmax: 16, tol: 1.45, moveK: 1.0, prone: true, c0: 0.18, c1: 0.017, grip: 4.4, hold: 34 }
};
// pinturas: liberadas pelos desafios (need = quantos desafios cumpridos)
const PAINTS = [
  { k: 'classica', name: 'Clássica', deck: 0xfdf3df, stripe: 0xff7a59, rail: 0x2fa894, need: 0 },
  { k: 'piscina', name: 'Piscina', deck: 0xe8fbff, stripe: 0x2fd0bc, rail: 0x3d6fb6, need: 2 },
  { k: 'sol', name: 'Pôr do sol', deck: 0xffe0b8, stripe: 0xe8506e, rail: 0xff9f1c, need: 4 },
  { k: 'noite', name: 'Noite', deck: 0x23394a, stripe: 0xffd166, rail: 0x0f2230, need: 6 },
  { k: 'dourada', name: 'Dourada', deck: 0xffd166, stripe: 0xfdf6e8, rail: 0xc79a62, need: 9 }
];
const boardDef = k => BOARDS[k] || BOARDS.short;
const paintDef = k => PAINTS.find(p => p.k === k) || PAINTS[0];
function applyBoardLook(g, type, paint) {
  if (!g.userData.malha) return;
  if (!FORMAS[type]) type = 'short'; const P = paintDef(paint);
  g.userData.look = type + '|' + paint; g.userData.tipo = type;
  g.scale.setScalar(g === board && MODS.bigBoard ? 1.8 : 1);   // brecha: só no seu jogo
  g.userData.malha.geometry = geoDaPrancha(type); g.userData.mat.map = pinturaPrancha(type, P.k); g.userData.mat.needsUpdate = true;
}
const curBoard = () => boardDef(CFG.board);
const board = makeBoard();
applyBoardLook(board, CFG.board, CFG.paint);
if (!Number.isInteger(CFG.visual) || !VISUAIS[CFG.visual]) CFG.visual = 0;
// roupas: lisa e detalhe
const ROUPAS = [{ n: 'Coral', c: [0xe8593b, 0xffd166] }, { n: 'Marinho', c: [0x274a78, 0xf4efe4] }, { n: 'Mata', c: [0x2f7a5b, 0xffd166] }, { n: 'Areia', c: [0xe9d3a4, 0x8a4a2f] }, { n: 'Uva', c: [0x6b3f7d, 0xf2a65a] }, { n: 'Preto', c: [0x23272b, 0x2fd0bc] }];
if (!Number.isInteger(CFG.roupa) || !ROUPAS[CFG.roupa]) CFG.roupa = 0;
const visMeu = () => VISUAIS[CFG.visual] || VISUAIS[0], ROUPA = ROUPAS[CFG.roupa].c.slice();
function vesteChar(root, vis, c, leve) {
  const ch = root.userData.ch, k = vis.quem + vis.pele + c + !!leve; if (ch.veste === k) return; ch.veste = k;
  ch.m.geometry = geoDoSurfista(vis.quem + (leve ? '_leve' : '')); [c[0], c[1], vis.pele, vis.cabelo].forEach((x, i) => ch.mat.userData.u.uTinta.value[i + 1].set(x));
}
function vesteMeu() { const c = ROUPAS[CFG.roupa].c; ROUPA[0] = c[0]; ROUPA[1] = c[1]; vesteChar(hero, visMeu(), ROUPA); if (REPLAY.actor) vesteChar(REPLAY.actor.h, visMeu(), ROUPA); }
const hero = makeChar(ROUPA[0], ROUPA[1], { vis: visMeu() });
const J = hero.userData.J;
const rig = new THREE.Group(); scene.add(rig);
scene.add(hero);
const BOARD_HOME = new V3(3.2, 0, -15);
function boardToSand(x, z, yaw) { scene.add(board); board.position.set(x, terrainH(x, z) + 0.05, z); board.rotation.set(0, yaw, 0); }
boardToSand(BOARD_HOME.x, BOARD_HOME.z, 0.6);
const marker = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 4), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
marker.rotation.x = Math.PI; scene.add(marker);

/* ---------- Caldo: o corpo solto dentro da onda ----------
   15 partículas nas juntas (Verlet, 120 passos/s) ligadas por bastões, com joelho e cotovelo que só dobram para o lado
   certo e músculos: no caldo o corpo se encolhe e protege a cabeça, depois nada para cima.
   Quem manda no movimento é a ÁGUA. fluxo() diz a velocidade da água em cada ponto da onda: ela sobe a parede e suga,
   o lábio cai e bate, o rolo gira para a frente em cima e para trás embaixo (a "máquina de lavar"), a espuma empurra
   para a praia e o fundo puxa de volta. Cada parte do corpo é arrastada pela água do lugar onde ela está; por isso o
   corpo gira, dobra e afunda sozinho, diferente a cada vaca. Água cheia de ar sustenta menos: é ela que segura embaixo.
   A prancha é um corpo rígido (4 partículas) que boia, capota e puxa o pé pela cordinha. */
const RD_N = ['pel', 'che', 'hea', 'shL', 'shR', 'elL', 'elR', 'haL', 'haR', 'hpL', 'hpR', 'knL', 'knR', 'ftL', 'ftR'];
const RI = {}; RD_N.forEach((n, i) => { RI[n] = i; });
const RD_REST = { pel: [0, 0.95, 0], che: [0, 1.5, 0], hea: [0, 1.74, 0], shL: [0.235, 1.5, 0], shR: [-0.235, 1.5, 0], elL: [0.235, 1.2, 0], elR: [-0.235, 1.2, 0],
  haL: [0.235, 0.9, 0], haR: [-0.235, 0.9, 0], hpL: [0.095, 0.92, 0], hpR: [-0.095, 0.92, 0], knL: [0.095, 0.48, 0], knR: [-0.095, 0.48, 0], ftL: [0.095, 0.03, 0], ftR: [-0.095, 0.03, 0] };
const rdDist = (a, b) => Math.hypot(RD_REST[a][0] - RD_REST[b][0], RD_REST[a][1] - RD_REST[b][1], RD_REST[a][2] - RD_REST[b][2]);
const RD_LINKS = [['pel', 'che'], ['che', 'hea'], ['che', 'shL'], ['che', 'shR'], ['shL', 'shR'], ['pel', 'hpL'], ['pel', 'hpR'], ['hpL', 'hpR'],
  ['pel', 'shL'], ['pel', 'shR'], ['che', 'hpL'], ['che', 'hpR'], ['shL', 'hpR'], ['shR', 'hpL'],
  ['shL', 'elL'], ['elL', 'haL'], ['shR', 'elR'], ['elR', 'haR'], ['hpL', 'knL'], ['knL', 'ftL'], ['hpR', 'knR'], ['knR', 'ftR']].map(([a, b]) => [RI[a], RI[b], rdDist(a, b)]);
// limites das juntas: distância mínima (cotovelo e joelho não dobram por completo, pescoço não quebra)
const RD_MIN = [['shL', 'haL', 0.32], ['shR', 'haR', 0.32], ['hpL', 'ftL', 0.5], ['hpR', 'ftR', 0.5], ['pel', 'hea', 0.66], ['shL', 'hea', 0.24], ['shR', 'hea', 0.24],
  ['haL', 'hpL', 0.12], ['haR', 'hpR', 0.12], ['ftL', 'ftR', 0.12], ['knL', 'knR', 0.12]].map(([a, b, d]) => [RI[a], RI[b], d]);
const RD_BUOY = [1.12, 1.5, 1.25, 1.15, 1.15, 1.0, 1.0, 0.95, 0.95, 1.08, 1.08, 0.98, 0.98, 0.9, 0.9];
const RD_H = 1 / 120;
const RD_AREA = [1, 1.1, 0.8, 1, 1, 1.1, 1.1, 1.4, 1.4, 1, 1, 1.1, 1.1, 1.5, 1.5];
const RD = { on: false, fv: [], ar: new Float32Array(19), enc: 0, nada: 0, B: [], BO: [], bL: 0, bw: new Float32Array(4), bq: new THREE.Quaternion(), fundo: 0, t: 0, acc: 0, p: [], o: [], wh: new Float32Array(15), wf: new Float32Array(15), wv: new Float32Array(15), hp: new Float32Array(15),
  b: new V3(), bo: new V3(), byaw: 0, spin: new V3(), swim: 0, cm: new V3(),
  carry: null, cT: new V3(), cV: new V3(), cHas: false, holdT: 2 };
for (let i = 0; i < 15; i++) { RD.p.push(new V3()); RD.o.push(new V3()); }
for (let i = 0; i < 19; i++) RD.fv.push(new V3()); for (let i = 0; i < 4; i++) { RD.B.push(new V3()); RD.BO.push(new V3()); }
const _ra = new V3(), _rb = new V3(), _rc = new V3(), _rd = new V3(), _re = new V3(), _rm = new THREE.Matrix4();
const _rq1 = new THREE.Quaternion(), _rq2 = new THREE.Quaternion(), _rq3 = new THREE.Quaternion(), _rq4 = new THREE.Quaternion();
const V_DOWN = new V3(0, -1, 0), V_UP = new V3(0, 1, 0);
const JL = () => [J.hips, J.spine, J.head, J.shL, J.elL, J.shR, J.elR, J.hipL, J.knL, J.hipR, J.knR];
/* Velocidade da água num ponto (mundo parado). Devolve em out; fluxo.ar = quanto ar tem na água ali (0 a 1). */
const _fw = { h: 0, foam: 0 };
const _fu = new V3();
function fluxo(x, y, z, out) {
  out.set(0, 0, 0); fluxo.ar = 0; const wo = waveAt(x, z, _fw), h = wo.h, fo = clamp(wo.foam, 0, 1.3); fluxo.h = h; fluxo.fo = fo;
  for (let i = 0; i < 3; i++) {
    const c = colW(i, x), w = W[i]; if (c.A < 0.3) continue; const A = c.A, u = (c.zc - z) / c.L; if (u < -1.4 || u > 2.4) continue;
    const vg = Math.sqrt(9.8 * A), base = LEVEL * (1 - smooth(40, 120, z)), yr = y - base, env = smooth(-1.4, -0.5, u) * smooth(2.4, 1.5, u);
    if (c.hc > 0.4 && c.ph > 0.03 && c.ph < 1.12 && u > -0.3) {                         // dentro do lábio: cai com ele
      const te = tabU(oCe, c.ph, u) / 150, en = tabU(oEn, c.ph, u) / 200 - 0.1;
      if (te < 1.3 && yr > te * A - 0.25 && yr < en * A + 0.3) {
        const p0 = lin(OP.ponta, c.ph), p1 = lin(OP.ponta, Math.min(c.ph + 0.06, 1.1)), q = 1 / (0.06 * w.land); out.set(0, (p1[1] - p0[1]) * A * q, -C - (p1[0] - p0[0]) * c.L * q).clampLength(0, 26); fluxo.ar = 0.35; fluxo.h = Math.max(h, base + en * A); return out;
      }
    }
    const prof = Math.max(0, h - y), dec = Math.exp(-prof / (0.5 * A + 0.3)) * env;
    if (c.ph < 1.5 && dec > 0.02) {                                                       // parede: a água sobe e te leva junto
      const gz = clamp((waveAt(x, z + 0.3, _lw).h - waveAt(x, z - 0.3, _lw).h) / 0.6, -3, 3), sq = 1 / Math.sqrt(1 + gz * gz), v = lerp(C * Math.max(1, Math.sqrt(A / 4.5)), Math.max(0.48 * vg, 2.2), clamp(yr / A, 0, 1)), k = dec * smooth(0.12, 0.5, Math.abs(gz)) * (1 - smooth(1.1, 1.5, c.ph));
      out.y += v * gz * sq * k; out.z += (v * sq - C) * k;
    }
    if (c.ph > 0.92) {                                                                    // rolo depois que o lábio bate
      const k = smooth(0.92, 1.12, c.ph) * Math.exp(-Math.max(0, c.ph - 1.7) / 1.5) * (0.35 + 0.65 * c.hc) * c.fo, u0 = lerp(0.72, 0.95, smooth(1, 2, c.ph)), R = 0.46 * A + 0.15, dz = z - (c.zc - c.L * u0), dy = yr - 0.26 * A, r = Math.hypot(dz, dy) / R, f = (r < 1 ? 1 : Math.exp(-(r - 1) * 2.6)) * k, om = 1.35 * vg / R;
      out.y += om * dz * f; out.z += -om * dy * f - C * 0.78 * f; fluxo.ar = Math.max(fluxo.ar, clamp(f * 1.2, 0, 1));
      const tb = 0.30 * vg * f, s1 = T * 5.1 / Math.sqrt(A), q = 2.3 / (0.4 * A + 0.5);       // redemoinhos menores
      out.x += tb * 1.6 * Math.sin(q * z + s1 + 3 * Math.sin(q * y * 0.7 - s1 * 0.6)); out.y += tb * Math.sin(q * x * 1.3 - s1 * 1.4 + 2 * Math.sin(q * z)); out.z += tb * Math.sin(q * y * 1.7 + s1 * 0.8 + 2 * Math.sin(q * x));
      if (yr < 0.1 * A) out.z += 1.4 * k * env;                                           // no fundo a água volta para o mar
    }
    if (fo > 0.3) { const k = clamp((fo - 0.3) * 1.3, 0, 1) * dec; out.z += (-C * 0.7 - out.z) * k * 0.55; fluxo.ar = Math.max(fluxo.ar, k * 0.75); }
  }
  return out;
}
// orientação com eixo Y = yAx e X = xAx (ortogonalizado)
function basisQ(xAx, yAx, out) {
  _rb.copy(yAx).normalize(); _ra.copy(xAx).addScaledVector(_rb, -xAx.dot(_rb));
  if (_ra.lengthSq() < 1e-8) _ra.set(1, 0, 0); _ra.normalize();
  _rc.crossVectors(_ra, _rb); _rm.makeBasis(_ra, _rb, _rc); return out.setFromRotationMatrix(_rm);
}
// aponta o osso (direção de repouso rest, no espaço do pai) para from→to; devolve a rotação do osso no mundo
function aimBone(bone, parentQ, from, to, rest, outWorld) {
  _rd.subVectors(to, from); if (_rd.lengthSq() < 1e-8) _rd.copy(rest);
  _rd.applyQuaternion(_rq4.copy(parentQ).invert()).normalize();
  bone.quaternion.setFromUnitVectors(rest, _rd);
  return outWorld.copy(parentQ).multiply(bone.quaternion);
}
function rdStart(vx, vy, vz, opt = {}) {
  (hero.parent || scene).updateMatrixWorld(true);
  const P = RD.p, O = RD.o, wp = (o, x, y, z) => o.localToWorld(new V3(x, y, z));
  P[RI.pel].copy(J.hips.getWorldPosition(new V3()));
  P[RI.che].copy(wp(J.spine, 0, 0.45, 0)); P[RI.hea].copy(wp(J.head, 0, 0.17, 0));
  P[RI.shL].copy(J.shL.getWorldPosition(new V3())); P[RI.shR].copy(J.shR.getWorldPosition(new V3()));
  P[RI.elL].copy(J.elL.getWorldPosition(new V3())); P[RI.elR].copy(J.elR.getWorldPosition(new V3()));
  P[RI.haL].copy(wp(J.elL, 0, -0.3, 0)); P[RI.haR].copy(wp(J.elR, 0, -0.3, 0));
  P[RI.hpL].copy(J.hipL.getWorldPosition(new V3())); P[RI.hpR].copy(J.hipR.getWorldPosition(new V3()));
  P[RI.knL].copy(J.knL.getWorldPosition(new V3())); P[RI.knR].copy(J.knR.getWorldPosition(new V3()));
  P[RI.ftL].copy(wp(J.knL, 0, -0.45, 0)); P[RI.ftR].copy(wp(J.knR, 0, -0.45, 0));
  // tombo inicial: rola por cima da cabeça para a frente (o lábio joga você em direção à praia)
  const tv = opt.throwV || new V3(0, 0, 0), w0 = opt.spin || new V3(-3 - Math.random() * 3, rs(2), rs(2));
  const pel = P[RI.pel];
  for (let i = 0; i < 15; i++) {
    _ra.subVectors(P[i], pel); _rb.crossVectors(w0, _ra);
    O[i].set(P[i].x - (vx + tv.x + _rb.x) * RD_H, P[i].y - (vy + tv.y + _rb.y) * RD_H, P[i].z - (vz + tv.z + _rb.z) * RD_H);
    const wo = waveAt(P[i].x, P[i].z, _lw); RD.hp[i] = wo.h; RD.wh[i] = wo.h; RD.wf[i] = wo.foam; RD.wv[i] = 0;
  }
  rig.updateMatrixWorld(true);
  RD.b.copy(rig.getWorldPosition(new V3())); RD.bL = (FORMAS[board.userData.tipo] || FORMAS.short).L * 0.42 * board.scale.x;
  for (let i = 0; i < 4; i++) { const r = RD_BR(i); RD.B[i].copy(rig.localToWorld(new V3(r[0], r[1], r[2]))); const sp = 2 + (i === 0 ? 1.6 : 0) + rs(1); RD.BO[i].set(RD.B[i].x - (vx * 0.8 + rs(1)) * RD_H, RD.B[i].y - sp * RD_H, RD.B[i].z - (vz * 0.85 + rs(1)) * RD_H); }
  RD.enc = 0; RD.nada = 0; RD.fundo = 0; RD.sub = 0; RD.dir = rs(1) > 0 ? 1 : -1;
  RD.byaw = S.heading; RD.spin.set(-3.5 - Math.random() * 2.5, rs(1.2), rs(1.2));
  RD.t = 0; RD.acc = 0; RD.swim = 0; RD.on = true;
  RD.carry = opt.carry || null; RD.cHas = false; RD.holdT = opt.holdT || 2;
  scene.add(hero);
  rdPose();
}
const RD_BR = i => i === 0 ? [0, 0.05, RD.bL] : i === 1 ? [0, 0.05, -RD.bL] : i === 2 ? [0.2, 0.03, 0] : [-0.2, 0.03, 0];
const RD_BL = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], CORDA = 2.15;
function rdLiga(pa, pb, L, k, so) {   // puxa dois pontos para a distância L. so: 1 = só se passou, -1 = só se está perto demais
  _ra.subVectors(pb, pa); const d = _ra.length() || 1e-6; if ((so > 0 && d <= L) || (so < 0 && d >= L)) return; const q = (d - L) / d * 0.5 * k; pa.addScaledVector(_ra, q); pb.addScaledVector(_ra, -q);
}
function rdStep(h) {
  const P = RD.p, O = RD.o, cm = RD.cm.set(0, 0, 0), g = 9.8;
  for (let i = 0; i < 15; i++) cm.add(P[i]); cm.multiplyScalar(1 / 15);
  const presa = RD.t < RD.holdT * 0.8;
  // direções do corpo: frente e cima
  _re.subVectors(P[RI.shL], P[RI.shR]).normalize(); const up = _rfw.subVectors(P[RI.che], P[RI.pel]).normalize(), fr = _rfr.crossVectors(_re, up).normalize();
  for (let i = 0; i < 15; i++) {
    const p = P[i], o = O[i], f = RD.fv[i], ar = RD.ar[i];
    const vx = (p.x - o.x) / h, vy = (p.y - o.y) / h, vz = (p.z - o.z) / h, sub = clamp((RD.wh[i] - p.y + 0.1) / 0.3, 0, 1);
    let ax = 0, ay = -g, az = 0;
    // empuxo: água com ar sustenta menos; enquanto o caldo segura, quase nada
    ay += g * RD_BUOY[i] * sub * (RD.carry ? 0 : (presa ? 0.62 : 1.12 + RD.swim * 0.35) * (1 - 0.5 * ar));
    // arrasto: cresce com o quadrado da velocidade contra a água dali. Encolhido, pega menos água
    const rx = f.x - vx, ry = f.y - vy, rz = f.z - vz, rel = Math.sqrt(rx * rx + ry * ry + rz * rz), kd = sub > 0 ? Math.min(sub * RD_AREA[i] * (1.1 + 0.62 * rel) * (1 - 0.35 * RD.enc), 26) : 0.12;
    if (sub > 0) { ax += rx * kd; ay += ry * kd; az += rz * kd; } else { ax -= vx * kd; ay -= vy * kd; az -= vz * kd; }
    if (RD.carry && RD.cHas) {   // levado pelo lábio: o corpo segue a ponta dele e rola por cima da crista
      ax += (RD.cT.x - cm.x) * 30 + (RD.cV.x - vx) * 7; ay += (RD.cT.y - cm.y) * 30 + (RD.cV.y - vy) * 7 + g; az += (RD.cT.z - cm.z) * 30 + (RD.cV.z - vz) * 7;
      _ra.subVectors(p, cm); _rb.crossVectors(RD.spin, _ra); ax += _rb.x * 6; ay += _rb.y * 6; az += _rb.z * 6;
    }
    // nadar: braçadas para cima e pernada
    if (RD.nada > 0.05) {
      const k = RD.nada, bs = i === RI.haL ? 1 : i === RI.haR ? -1 : 0, ps = i === RI.ftL ? 1 : i === RI.ftR ? -1 : 0;
      if (bs) { const q = Math.sin(RD.t * 6.5) * bs; ax += (up.x * q * 26 + fr.x * 9 * Math.cos(RD.t * 6.5) * bs) * k; ay += (up.y * q * 26 + fr.y * 9 * Math.cos(RD.t * 6.5) * bs) * k; az += (up.z * q * 26 + fr.z * 9 * Math.cos(RD.t * 6.5) * bs) * k; }
      if (ps) { const q = Math.sin(RD.t * 12) * ps * 22 * k; ax += fr.x * q; ay += fr.y * q; az += fr.z * q; }
      if (i === RI.hea || i === RI.che) ay += 5 * k; if (i === RI.pel) ay -= 1.5 * k;           // cabeça para cima
    }
    const nx = p.x + (p.x - o.x) * 0.999 + ax * h * h, ny = p.y + (p.y - o.y) * 0.999 + ay * h * h, nz = p.z + (p.z - o.z) * 0.999 + az * h * h;
    o.copy(p); p.set(nx, ny, nz);
    const ter = terrainH(p.x, p.z) + (i < 3 ? 0.13 : 0.06);
    if (p.y < ter) {   // bateu na areia: quica um pouco, raspa e levanta poeira
      const bate = (o.y - p.y) / h; if (bate > 1.6) RD.fundo = Math.max(RD.fundo, bate); p.y = ter; o.y = ter + (bate > 0 ? -bate * h * 0.22 : 0); o.x += (p.x - o.x) * 0.3; o.z += (p.z - o.z) * 0.3;
    }
  }
  const enc = RD.enc * 0.10;
  for (let it = 0; it < 8; it++) {
    for (const [a, b, L] of RD_LINKS) rdLiga(P[a], P[b], L, 1, 0);
    for (const [a, b, L] of RD_MIN) rdLiga(P[a], P[b], L, 1, -1);
    if (enc > 0.005) {   // encolher: mãos na cabeça, joelhos no peito, calcanhar na bunda
      rdLiga(P[RI.haL], P[RI.hea], 0.2, enc, 1); rdLiga(P[RI.haR], P[RI.hea], 0.2, enc, 1); rdLiga(P[RI.knL], P[RI.che], 0.42, enc, 1); rdLiga(P[RI.knR], P[RI.che], 0.42, enc, 1); rdLiga(P[RI.ftL], P[RI.pel], 0.42, enc * 0.7, 1); rdLiga(P[RI.ftR], P[RI.pel], 0.42, enc * 0.7, 1);
    }
    // joelho dobra para trás, cotovelo para a frente, coxa não passa muito para trás do corpo
    for (let q = 0; q < 2; q++) {
      const hp = P[q ? RI.hpR : RI.hpL], kn = P[q ? RI.knR : RI.knL], ft = P[q ? RI.ftR : RI.ftL], sh = P[q ? RI.shR : RI.shL], el = P[q ? RI.elR : RI.elL], ha = P[q ? RI.haR : RI.haL];
      let sx = (kn.x - (hp.x + ft.x) / 2) * fr.x + (kn.y - (hp.y + ft.y) / 2) * fr.y + (kn.z - (hp.z + ft.z) / 2) * fr.z; const ey = (kn.x - hp.x) * up.x + (kn.y - hp.y) * up.y + (kn.z - hp.z) * up.z;
      if (sx < 0.015 && ey < 0.1) { const k = (0.015 - sx) * 0.45; kn.addScaledVector(fr, k); hp.addScaledVector(fr, -k * 0.5); ft.addScaledVector(fr, -k * 0.5); }
      sx = (kn.x - hp.x) * fr.x + (kn.y - hp.y) * fr.y + (kn.z - hp.z) * fr.z; if (sx < -0.2) { const k = (-0.2 - sx) * 0.4; kn.addScaledVector(fr, k); hp.addScaledVector(fr, -k); }
      sx = (el.x - (sh.x + ha.x) / 2) * fr.x + (el.y - (sh.y + ha.y) / 2) * fr.y + (el.z - (sh.z + ha.z) / 2) * fr.z; if (sx > 0.06 && (el.y - sh.y) * up.y < 0.05) { const k = (sx - 0.06) * 0.35; el.addScaledVector(fr, -k); ha.addScaledVector(fr, k * 0.5); sh.addScaledVector(fr, k * 0.5); }
    }
  }
  // prancha: 4 pontos rígidos, muito leve; plana arrasta pouco de comprido e muito de chapa
  const B = RD.B, BO = RD.BO; _rm.makeBasis(_ra.set(1, 0, 0), _rb.set(0, 1, 0), _rc.set(0, 0, 1));
  const bx = _rbx.subVectors(B[2], B[3]).normalize(), bz = _rbz.subVectors(B[0], B[1]).normalize(), by = _rby.crossVectors(bz, bx);
  for (let i = 0; i < 4; i++) {
    const p = B[i], o = BO[i], f = RD.fv[15 + i], ar = RD.ar[15 + i], vx = (p.x - o.x) / h, vy = (p.y - o.y) / h, vz = (p.z - o.z) / h, sub = clamp((RD.bw[i] + 0.03 - p.y) / 0.14, 0, 1);
    const rx = f.x - vx, ry = f.y - vy, rz = f.z - vz, ch = rx * by.x + ry * by.y + rz * by.z, kc = sub * Math.min(2 + 1.1 * Math.abs(ch), 24), ks = sub * 0.9 + 0.08;
    let ax = rx * ks + by.x * ch * kc, ay = ry * ks + by.y * ch * kc - g + g * 2.9 * sub * (1 - 0.4 * ar), az = rz * ks + by.z * ch * kc;
    if (by.y < 0.4 && ar < 0.25 && sub > 0.05 && i > 1) ay += (i === 2 ? 1 : -1) * RD.dir * 14 * (0.4 - by.y);      // de cabeça para baixo na água calma: desvira
    const nx = p.x + (p.x - o.x) * 0.999 + ax * h * h, ny = p.y + (p.y - o.y) * 0.999 + ay * h * h, nz = p.z + (p.z - o.z) * 0.999 + az * h * h; o.copy(p); p.set(nx, ny, nz);
    const ter = terrainH(p.x, p.z) + 0.05; if (p.y < ter) { p.y = ter; o.x += (p.x - o.x) * 0.2; o.z += (p.z - o.z) * 0.2; }
  }
  for (let it = 0; it < 6; it++) {
    for (const [a, b] of RD_BL) { const u = RD_BR(a), v = RD_BR(b); rdLiga(B[a], B[b], Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), 1, 0); }
    // cordinha: elástica, puxa o pé e a rabeta
    _ra.subVectors(B[1], P[RI.ftR]); const d = _ra.length(); if (d > CORDA) { const k = (d - CORDA) / d * (d > CORDA + 0.5 ? 0.8 : 0.22); B[1].addScaledVector(_ra, -k * 0.8); P[RI.ftR].addScaledVector(_ra, k * 0.2); }
  }
}
const _rfw = new V3(), _rfr = new V3(), _rbx = new V3(), _rby = new V3(), _rbz = new V3(), _rwp = new V3();
/* Caldo ("over the falls"): o lábio te suga parede acima e te leva junto. O corpo segue a ponta de verdade do lábio
   daquela coluna (a mesma malha que aparece na tela) até ele bater na base; aí vem a pancada para baixo e para a
   frente, e a água branca te segura e gira por um tempo que cresce com o tamanho da onda. */
function updateCarry(dt) {
  const c = RD.carry; c.t += dt;
  const i = W.findIndex(w => w.n === c.n);
  let ok = i >= 0 && c.t < c.max;
  if (ok) {
    const pel = RD.p[RI.pel], w = W[i], c0 = colW(i, clamp(pel.x, -BH, BH));
    ok = c0.ph > -0.3 && c0.ph < 1.03 && c0.A > 0.5;
    if (ok) {
      perfilPt(i, clamp(pel.x, -BH, BH), OK[2] - 5, _pp); _rc.set(pel.x, _pp.y, _pp.z);
      if (RD.cHas) RD.cV.subVectors(_rc, RD.cT).multiplyScalar(1 / Math.max(dt, 1e-3)); else RD.cV.set(0, C * 0.8, -C * 0.4);
      RD.cV.clampLength(0, 25);
      RD.cT.copy(_rc); RD.cHas = true;
    }
  }
  if (!ok) {
    // o lábio bateu na base: pancada para baixo e para a frente, junto com a água
    RD.carry = null;
    const v = RD.cV, sx = clamp(v.x, -6, 6), sy = Math.min(-5, v.y * 0.8 - 3), sz = clamp(v.z, -10, 0) - 2;
    for (let q = 0; q < 15; q++) RD.o[q].set(RD.p[q].x - sx * RD_H, RD.p[q].y - sy * RD_H, RD.p[q].z - sz * RD_H);
    RD.spin.set(-7 - Math.random() * 3, rs(2), rs(2)); RD.t = Math.min(RD.t, 0.3);
    const pel = RD.p[RI.pel];
    emit(pel.x, pel.y, pel.z, 0, 4, -2, 60, 2.2, 1.4); emitMist(pel.x, pel.y + 0.5, pel.z, 0, 1.5, -1, 4, 1.4, 3.5);
    splashSound(1); shakeT = Math.max(shakeT, 1.2); dropsT = Math.max(dropsT, 1.6);
  }
}
function rdUpdate(dt) {
  RD.t += dt;
  if (RD.carry) updateCarry(dt);
  let ar = 0;
  for (let i = 0; i < 19; i++) {
    const p = i < 15 ? RD.p[i] : RD.B[i - 15]; fluxo(p.x, p.y, p.z, RD.fv[i]); RD.ar[i] = fluxo.ar; if (i < 15) { RD.wh[i] = fluxo.h; RD.wf[i] = fluxo.fo; ar += fluxo.ar / 15; } else RD.bw[i - 15] = fluxo.h;
  }
  RD.arM = ar; if (RD.wf[1] < 0.3) RD.spin.multiplyScalar(Math.exp(-1.5 * dt));
  // músculos: encolhe na hora da pancada (ou segurando Ctrl), nada quando a água solta
  const quer = RD.carry || RD.t < 0.25 ? 0.15 : crouchKey() ? 1 : RD.t < RD.holdT * 0.75 ? 0.35 + 0.5 * ar : 0; RD.enc = lerp(RD.enc, quer, 1 - Math.exp(-5 * dt));
  RD.nada = lerp(RD.nada, !RD.carry && RD.t > RD.holdT * 0.75 && RD.p[RI.hea].y < RD.wh[RI.hea] + 0.1 ? 0.45 + RD.swim * 0.8 : 0, 1 - Math.exp(-4 * dt));
  RD.acc = Math.min(RD.acc + dt, 0.1);
  while (RD.acc >= RD_H) { rdStep(RD_H); RD.acc -= RD_H; }
  if (RD.fundo > 1.6) {   // pancada no fundo
    const pel = RD.p[RI.pel], k = clamp(RD.fundo / 6, 0.2, 1); shakeT = Math.max(shakeT, 0.8 * k); splashSound(0.3 * k); poeira(pel.x, terrainH(pel.x, pel.z), pel.z, 5 + 8 * k); RD.fundo = 0;
  }
  rdPose();
  // prancha
  const B = RD.B; RD.b.set((B[2].x + B[3].x) / 2, (B[2].y + B[3].y) / 2, (B[2].z + B[3].z) / 2);
  const bx = _rbx.subVectors(B[2], B[3]), bz = _rbz.subVectors(B[0], B[1]).normalize(); bx.addScaledVector(bz, -bx.dot(bz)).normalize(); _rby.crossVectors(bz, bx); _rm.makeBasis(bx, _rby, bz); RD.bq.setFromRotationMatrix(_rm);
  rig.quaternion.copy(RD.bq); rig.position.copy(RD.b).addScaledVector(_rby, -0.03); RD.byaw = Math.atan2(bz.x, bz.z);
}
function poeira(x, y, z, n) { for (let k = 0; k < n; k++) spawn(4, x + rs(0.5), y + 0.1, z + rs(0.5), rs(1.2), 0.3 + Math.random() * 0.6, rs(1.2), 0.5 + Math.random() * 0.6, 1.6 + Math.random(), 0.5); }
// passa as partículas para os ossos do boneco
function rdPose() {
  const P = RD.p, hipsQ = _rq1, spQ = _rq2, tmpW = _rq3;
  basisQ(_re.subVectors(P[RI.hpL], P[RI.hpR]), _rd.subVectors(P[RI.che], P[RI.pel]), hipsQ);
  hero.quaternion.copy(hipsQ);
  hero.position.copy(P[RI.pel]).sub(_re.set(0, 0.95, 0).applyQuaternion(hipsQ));
  J.hips.position.set(0, 0.95, 0); J.hips.rotation.set(0, 0, 0);
  basisQ(_re.subVectors(P[RI.shL], P[RI.shR]), _rd.subVectors(P[RI.che], P[RI.pel]), spQ);
  J.spine.quaternion.copy(hipsQ).invert().multiply(spQ);
  aimBone(J.head, spQ, P[RI.che], P[RI.hea], V_UP, tmpW);
  // braços e pernas dobram no plano deles, para joelho e cotovelo apontarem para o lado certo
  const lx = _rwp.subVectors(P[RI.shL], P[RI.shR]).normalize().clone(), hx = _rwp.subVectors(P[RI.hpL], P[RI.hpR]).normalize().clone(), q = _rqp;
  membro(J.shL, J.elL, spQ, P[RI.shL], P[RI.elL], P[RI.haL], lx, -1, q); membro(J.shR, J.elR, spQ, P[RI.shR], P[RI.elR], P[RI.haR], lx, -1, q);
  membro(J.hipL, J.knL, hipsQ, P[RI.hpL], P[RI.knL], P[RI.ftL], hx, 1, q); membro(J.hipR, J.knR, hipsQ, P[RI.hpR], P[RI.knR], P[RI.ftR], hx, 1, q);
  hero.userData.ch.pe = 0.15;
}
const _rqp = new THREE.Quaternion(), _rm1 = new V3(), _rm2 = new V3(), _rm3 = new V3();
function membro(b1, b2, paiQ, a, m, f, eixo, lado, q) {
  _rm1.subVectors(m, a).normalize(); _rm2.subVectors(f, m).normalize(); _rm3.crossVectors(_rm1, _rm2).multiplyScalar(lado * 3).add(eixo); if (_rm3.lengthSq() < 1e-4) _rm3.copy(eixo);
  const h = _rm3.clone(); basisQ(h, _rm1.negate(), q); b1.quaternion.copy(paiQ).invert().multiply(q);
  const w1 = q.clone(); basisQ(h, _rm2.negate(), q); b2.quaternion.copy(w1).invert().multiply(q);
}
// fim da vaca: sobe na prancha (ou fica de pé no raso) e o corpo passa suave do ragdoll para a pose normal
function rdEnd() {
  RD.on = false;
  hero.updateMatrixWorld(true);
  const wpos = hero.getWorldPosition(new V3()), wq = hero.getWorldQuaternion(new THREE.Quaternion());
  const jq = JL().map(j => j.quaternion.clone());
  S.pos.set(RD.b.x, 0, RD.b.z); S.heading = RD.byaw;
  S.speed = 0; S.wx = S.wz = 0; S.vx = S.vz = 0;
  const depth = waterH(S.pos.x, S.pos.z) - terrainH(S.pos.x, S.pos.z);
  if (depth < 0.6) { S.facing = S.heading; S.y = terrainH(S.pos.x, S.pos.z); enterWalk(); }
  else enterPaddle(false);
  const par = hero.parent; par.updateMatrixWorld(true);
  const sp = par.worldToLocal(wpos.clone()), sq = par.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq);
  S.rec = { t: 0.55, dur: 0.55, sp, sq, tp: hero.position.clone(), tq: hero.quaternion.clone(), jq, mode: S.mode };
}
function recoverBlend(dt) {
  const r = S.rec; if (!r) return;
  r.t -= dt;
  const fixed = r.mode === 'paddle';
  if (r.t <= 0 || r.mode !== S.mode) {
    if (fixed && r.mode === S.mode) { hero.position.copy(r.tp); hero.quaternion.copy(r.tq); }
    S.rec = null; return;
  }
  const k = smooth(0, 1, r.t / r.dur);                    // 1 = ragdoll, 0 = pose normal
  if (fixed) { hero.position.copy(r.tp); hero.quaternion.copy(r.tq); }
  hero.position.lerp(r.sp, k); hero.quaternion.slerp(r.sq, k);
  JL().forEach((j, i) => j.quaternion.slerp(r.jq[i], k));
}

/* Respingos: cada partícula é um pedacinho de água desenhado (tex/respingo.webp), não uma bolinha.
   tipo 0 leque de gotas, 1 névoa, 2 espuma boiando, 3 pedaço de água branca */
const SPN = 7000;
const spPos = new Float32Array(SPN * 3), spA = new Float32Array(SPN * 4), spB = new Float32Array(SPN * 3);   // A: tamanho, alfa, desenho, giro · B: velocidade na tela
const spKind = new Float32Array(SPN), spVel = new Float32Array(SPN * 3), spLife = new Float32Array(SPN), spMax = new Float32Array(SPN), spS0 = new Float32Array(SPN), spA0 = new Float32Array(SPN), spRv = new Float32Array(SPN);
const spGeo = new THREE.InstancedBufferGeometry();
spGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); spGeo.setIndex([0, 1, 2, 0, 2, 3]);
const spVivo = new Uint16Array(SPN), spOP = new THREE.InstancedBufferAttribute(new Float32Array(SPN * 3), 3), spOA = new THREE.InstancedBufferAttribute(new Float32Array(SPN * 4), 4), spOB = new THREE.InstancedBufferAttribute(new Float32Array(SPN * 3), 3);
for (const a of [spOP, spOA, spOB]) a.setUsage(THREE.DynamicDrawUsage);
spGeo.setAttribute('iP', spOP); spGeo.setAttribute('iA', spOA); spGeo.setAttribute('iB', spOB); spGeo.instanceCount = 0;
let spIdx = 0, spFrame = 0;
const uCorAgua = { value: new THREE.Color(0x0f5a68) }, uDentro = { value: 0 };
const sprayU = { uDentro, uCorAgua, uScale: { value: 600 }, uResp: { value: (() => { const t = new THREE.TextureLoader().load('tex/respingo.webp'); t.generateMipmaps = true; return t; })() } };
const sprayMat = new THREE.ShaderMaterial({
  uniforms: Object.assign(sprayU, { uSunColor: skyU.uSunColor, uSunDir: skyU.uSunDir, uFogColor: waterU.uFogColor, uZenith: skyU.uZenith, uHorizon: skyU.uHorizon }),
  transparent: true, depthWrite: false, fog: false,
  vertexShader: `attribute vec3 iP; attribute vec4 iA; attribute vec3 iB; varying vec2 vU; varying vec3 vI; varying vec3 vW; varying float vD;
    void main(){ vec4 mv=viewMatrix*vec4(iP,1.0); vec3 vv=(viewMatrix*vec4(iB,0.0)).xyz; vec2 dir=vv.xy; float sp=length(dir); float c=cos(iA.w), s=sin(iA.w);
      vec2 p=position.xy; vec2 r=vec2(p.x*c-p.y*s,p.x*s+p.y*c)*iA.x;
      if(iA.z<5.5 && sp>0.5){ vec2 u=dir/sp; float k=min(sp*0.035,0.6); r+=u*dot(r,u)*k; }
      mv.xy+=r; vD=-mv.z; float cel=floor(iA.z+0.5); vec2 q=vec2(mod(cel,4.0),3.0-floor(cel/4.0)); vU=(q+0.5+p*0.492)/4.0;
      vI=vec3(abs(iA.y)*smoothstep(0.25,1.1,vD),iA.z,iA.y<0.0?1.0:0.0); vW=iP; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uDentro; uniform vec3 uCorAgua; uniform sampler2D uResp; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform vec3 uFogColor; uniform vec3 uZenith; uniform vec3 uHorizon;
    varying vec2 vU; varying vec3 vI; varying vec3 vW; varying float vD;
    void main(){
      vec4 t=texture2D(uResp,vU); float a=t.r*vI.x; if(a<0.012) discard;
      vec3 V=normalize(cameraPosition-vW); float back=pow(max(dot(-V,uSunDir),0.0),5.0), nev=step(9.5,vI.y);
      vec3 col=(uZenith*0.62+uHorizon*0.50+vec3(0.18,0.19,0.21))*(0.70+0.42*t.g)+uSunColor*(0.05+0.12*t.g+back*mix(0.24,0.16,nev));
      col=mix(min(col,vec3(1.1)),uFogColor,smoothstep(160.0,900.0,vD));
      if(vI.z>0.5) col=vec3(0.62,0.52,0.38)*(0.55+0.4*t.g);                                    // poeira de areia
      if(uDentro>0.5) col=mix(col*vec3(0.62,0.86,0.88),uCorAgua,smoothstep(1.0,13.0,vD));
      gl_FragColor=vec4(col,a);
    }`
});
const spray = new THREE.Mesh(spGeo, sprayMat);
spray.frustumCulled = false; spray.renderOrder = 5; scene.add(spray);
const sprayMul = () => (QUAL[CFG.quality] || QUAL.alto).spray;
function spawn(kind, x, y, z, vx, vy, vz, size, life, alpha) {
  const i = spIdx = (spIdx + 1) % SPN, j = i * 3, r = Math.random;
  spPos[j] = x; spPos[j + 1] = y; spPos[j + 2] = z; spVel[j] = vx; spVel[j + 1] = vy; spVel[j + 2] = vz;
  spKind[i] = kind; spS0[i] = size; spLife[i] = life; spMax[i] = life; spA0[i] = alpha;
  spA[i * 4] = size; spA[i * 4 + 1] = 0; spA[i * 4 + 2] = kind === 0 ? (r() < (size < 0.5 ? 0.6 : 0.9) ? (r() * 6) | 0 : 15) : kind === 1 || kind === 4 ? 10 + ((r() * 4) | 0) : kind === 5 ? 14 : 6 + ((r() * 4) | 0);
  spA[i * 4 + 3] = kind === 0 ? rs(0.6) : r() * TAU; spRv[i] = kind === 1 ? rs(0.25) : rs(1.4);
}
const cnt = n => { const f = n * sprayMul(); return Math.floor(f) + (Math.random() < f % 1 ? 1 : 0); };
const rs = s => (Math.random() - 0.5) * 2 * s;
// gotas (mantém a assinatura antiga: n era o número de bolinhas; cada desenho novo vale por várias)
function emit(x, y, z, vx, vy, vz, n = 1, spread = 1, sz = 1) {
  n = cnt(n * 0.3);
  for (let k = 0; k < n; k++) spawn(0, x + rs(0.1 * spread), y, z + rs(0.1 * spread), vx + rs(spread), vy + Math.random() * 2 * spread, vz + rs(spread), (0.16 + Math.random() * 0.24) * (0.6 + 0.5 * sz) * (0.8 + 0.3 * spread), 0.5 + Math.random() * 0.6, 0.9);
}
function emitMist(x, y, z, vx, vy, vz, n = 1, spread = 1, size = 3) {
  n = cnt(n * 0.6);
  for (let k = 0; k < n; k++) spawn(1, x + rs(spread), y + rs(spread * 0.5), z + rs(spread), vx + rs(spread * 0.6), vy + Math.random() * spread * 0.6, vz + rs(spread * 0.6), size * (0.4 + Math.random() * 0.5), 1.6 + Math.random() * 1.8, 0.26);
}
function emitFoam(x, z, vx, vz, n = 1, spread = 1, life = 0) {
  n = cnt(n * 0.35);
  for (let k = 0; k < n; k++) spawn(2, x + rs(spread), terrainH(x, z) + 0.05, z + rs(spread), vx + rs(0.6), 0, vz + rs(0.6), 0.2 + Math.random() * 0.35, life || 1.2 + Math.random() * 1.4, 0.45);
}
/* espuma na borda da língua enquanto sobe; quando para, deixa uma linha de espuma na areia */
const swHalf = [false, false, false];
function swashFx(dt) {
  for (let i = 0; i < 3; i++) {
    const w = SW[i];
    for (let t = 0; t < 26; t++) {
      const x = -BH + Math.random() * 2 * BH;
      const zf = swashFront(w, x, _sw); if (zf > 500 || Math.abs(x) > BH) continue;
      if (_sw.up && Math.random() < dt * 20) emitFoam(x, zf + 0.3, 0, -_sw.u * 0.9, 1, 0.5);
    }
    const Tsw = 2 * Math.sqrt(2 * GB * w.Rh) / GB, half = w.tau > Tsw * 0.5 && w.tau < Tsw * 0.5 + 0.5;
    if (half && swHalf[i] !== w.n) { swHalf[i] = w.n; for (let x = -BH; x < BH; x += 2.4) { const zf = swashFront(w, x, _sw); if (zf < 500) emitFoam(x, zf + 0.15, 0, 0, 1, 0.4, 7 + Math.random() * 5); } }
  }
}
const _bf = new V3();
function updateSpray(dt) {
  spFrame = (spFrame + 1) % 3; let n = 0;
  const oP = spOP.array, oA = spOA.array, oB = spOB.array;
  for (let i = 0; i < SPN; i++) {
    if (spLife[i] <= 0) continue;
    spLife[i] -= dt; if (spLife[i] <= 0) continue;
    const j = i * 3, q = i * 4, k = spKind[i], t = 1 - spLife[i] / spMax[i];
    if (k === 0 || k === 3) {
      spVel[j + 1] -= 9.8 * dt;
      const dr = Math.exp((k ? -0.5 : -0.3) * dt); spVel[j] *= dr; spVel[j + 2] = spVel[j + 2] * dr + ENV.wz * 0.3 * dt;
      spPos[j] += spVel[j] * dt; spPos[j + 1] += spVel[j + 1] * dt; spPos[j + 2] += spVel[j + 2] * dt;
      spA[q] = spS0[i] * (0.55 + 0.75 * Math.sqrt(t)); spA[q + 1] = spA0[i] * smooth(0, 0.06, t) * (1 - smooth(0.55, 1, t));
      if (spVel[j + 1] < 0 && (i % 3) === spFrame && spPos[j + 1] < 6 && spPos[j + 1] + spS0[i] * 0.2 < waveAt(spPos[j], spPos[j + 2], _lw).h) spLife[i] = Math.min(spLife[i], 0.12 * spMax[i]);
    } else if (k === 1) {
      const dr = Math.exp(-1.6 * dt); spVel[j] *= dr; spVel[j + 1] = spVel[j + 1] * dr + 0.18 * dt; spVel[j + 2] = spVel[j + 2] * dr + (0.15 + ENV.wz * 0.35) * dt;   // a névoa vai com o vento
      spPos[j] += spVel[j] * dt; spPos[j + 1] += spVel[j + 1] * dt; spPos[j + 2] += spVel[j + 2] * dt;
      spA[q] = spS0[i] * (0.7 + 1.2 * t); spA[q + 1] = spA0[i] * smooth(0, 0.14, t) * (1 - smooth(0.35, 1, t));
    } else if (k === 4) {   // areia levantada no fundo
      const dr = Math.exp(-2 * dt); spVel[j] *= dr; spVel[j + 1] *= dr; spVel[j + 2] *= dr; spPos[j] += spVel[j] * dt; spPos[j + 1] += spVel[j + 1] * dt; spPos[j + 2] += spVel[j + 2] * dt;
      spA[q] = spS0[i] * (0.6 + 1.4 * t); spA[q + 1] = -spA0[i] * smooth(0, 0.1, t) * (1 - smooth(0.4, 1, t));
    } else if (k === 5) {   // bolha subindo
      fluxo(spPos[j], spPos[j + 1], spPos[j + 2], _bf); spVel[j] += (_bf.x - spVel[j]) * 4 * dt; spVel[j + 1] += (_bf.y + 0.9 - spVel[j + 1]) * 4 * dt; spVel[j + 2] += (_bf.z - spVel[j + 2]) * 4 * dt;
      spPos[j] += (spVel[j] + Math.sin(clock * 9 + i) * 0.15) * dt; spPos[j + 1] += spVel[j + 1] * dt; spPos[j + 2] += spVel[j + 2] * dt; spA[q] = spS0[i]; spA[q + 1] = spA0[i] * smooth(0, 0.05, t); if (spPos[j + 1] > fluxo.h - 0.02) spLife[i] = 0;
    } else {
      const dr = Math.exp(-0.5 * dt); spVel[j] *= dr; spVel[j + 2] *= dr;
      spPos[j] += spVel[j] * dt; spPos[j + 2] += spVel[j + 2] * dt;
      if ((i % 3) === spFrame || t < 0.1) spPos[j + 1] = Math.max(waveAt(spPos[j], spPos[j + 2], _lw).h, terrainH(spPos[j], spPos[j + 2])) + 0.05;
      spA[q] = spS0[i] * (1 + 0.6 * t); spA[q + 1] = spA0[i] * smooth(0, 0.08, t) * (1 - smooth(0.5, 1, t));
    }
    spA[q + 3] += spRv[i] * dt;
    const a = n * 3, b = n * 4; n++;
    oP[a] = spPos[j]; oP[a + 1] = spPos[j + 1]; oP[a + 2] = spPos[j + 2]; oB[a] = spVel[j]; oB[a + 1] = spVel[j + 1]; oB[a + 2] = spVel[j + 2];
    oA[b] = spA[q]; oA[b + 1] = spA[q + 1]; oA[b + 2] = spA[q + 2]; oA[b + 3] = spA[q + 3];
  }
  spGeo.instanceCount = n;
  spOP.updateRange.count = n * 3; spOA.updateRange.count = n * 4; spOB.updateRange.count = n * 3;
  spOP.needsUpdate = spOA.needsUpdate = spOB.needsUpdate = n > 0;
}

/* ---------- Estado do jogo ---------- */
const S = {
  mode: 'walk', pos: new V3(0, 0, -22), vx: 0, vz: 0, y: 0, vy: 0, grounded: true, facing: 0,
  hasBoard: false, heading: 0, speed: 0, wx: 0, wz: 0, spin: 0, wipeT: 0, phase: 0,
  ride: null, total: 0, best: 0, carveT: 0, lostT: 0, turn: 0, lastSlope: 0
};
try { S.best = +(localStorage.getItem('mare-dourada-best-novo') || 0) || 0; } catch (e) { }
S.y = terrainH(S.pos.x, S.pos.z);

/* ---------- Entrada ---------- */
const keys = {};
const pressed = {};
const touchAxis = { x: 0, y: 0 };
addEventListener('keydown', e => {
  if (e.target instanceof HTMLInputElement) return;   // digitando nome ou código da sala
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  // Ctrl é "abaixar": bloqueia os atalhos do navegador com Ctrl + tecla do jogo (Ctrl+S salvar, Ctrl+D favorito...).
  // Ctrl+W (fechar aba) o navegador não deixa bloquear: para isso existe o aviso de sair da página abaixo.
  if ((e.ctrlKey || e.metaKey) && started && /^(Key[A-Z]|Digit\d|Space)$/.test(e.code)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
// segurando Ctrl e apertando W sem querer, o navegador fecharia a aba: com o jogo começado ele pergunta antes
addEventListener('beforeunload', e => { if (started) { e.preventDefault(); e.returnValue = ''; } });
// abaixar: Ctrl (qualquer lado) ou C
const crouchKey = () => !!(keys.ControlLeft || keys.ControlRight || keys.KeyC);
/* Tela cheia com trava de teclado (Keyboard Lock). Numa página comum NENHUM site consegue impedir o Ctrl+W de
   fechar a aba. Em tela cheia o Chrome e o Edge deixam o jogo ficar com essas teclas: Ctrl+W vira "agachar + remar".
   O Esc fica de fora da trava, então ele continua saindo da tela cheia normalmente. */
const LOCK_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyQ', 'KeyG', 'KeyR', 'KeyT', 'KeyN', 'KeyC', 'KeyB', 'KeyP', 'KeyO', 'KeyH', 'KeyM', 'KeyF', 'KeyL', 'Space'];
let kbLocked = false, ctrlWarned = false;
function goFullscreen(on = true) {
  const el = document.documentElement;
  if (on) {
    let p = null;
    try { if (!document.fullscreenElement && el.requestFullscreen) p = el.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { }
    const lock = () => { try { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(LOCK_KEYS).then(() => { kbLocked = true; }, () => { }); } catch (e) { } };
    if (p && p.then) p.then(lock, () => { }); else lock();
  } else if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { });
}
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) { kbLocked = false; try { navigator.keyboard && navigator.keyboard.unlock && navigator.keyboard.unlock(); } catch (e) { } }
  const b = document.getElementById('bFull'); if (b) b.textContent = (document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia') + ' (F)';
});
// fora da tela cheia, avisa uma vez quando você segura Ctrl
addEventListener('keydown', e => {
  if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && started && !kbLocked && !ctrlWarned && !IS_TOUCH) {
    ctrlWarned = true;
    pop('Cuidado: Ctrl+W fecha a aba', 'aperte F para tela cheia (aí não fecha) ou use C para abaixar', true);
  }
});
const axisX = () => clamp((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + touchAxis.x, -1, 1);
const axisY = () => clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + touchAxis.y, -1, 1);
const take = c => { const v = pressed[c]; pressed[c] = false; return v; };

let camYaw = 0, camPitch = 0.26, camDist = 7.5, lastLook = -10, clock = 0;
let dragging = false;
canvas.addEventListener('mousedown', () => { dragging = true; canvas.style.cursor = 'grabbing'; if (started && canvas.requestPointerLock) { try { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch (e) { } } });
addEventListener('mouseup', () => { dragging = false; canvas.style.cursor = 'grab'; });
addEventListener('mousemove', e => {
  const locked = document.pointerLockElement === canvas;
  if (!locked && !dragging) return;
  camYaw -= e.movementX * 0.0035; camPitch = clamp(camPitch + e.movementY * 0.003, -0.15, 1.2); lastLook = clock;
});
canvas.addEventListener('wheel', e => { e.preventDefault(); camDist = clamp(camDist * (1 + Math.sign(e.deltaY) * 0.1), 3.5, 22); }, { passive: false });

// Toque
const isTouch = IS_TOUCH;
const touchLbl = { a: '', j: '' };
if (isTouch) {
  document.getElementById('touch').hidden = false;
  const stick = document.getElementById('stick'), knob = document.getElementById('knob');
  let sid = null; const r = 60;
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); moveStick(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === sid) moveStick(e); });
  const endStick = e => { if (e.pointerId !== sid) return; sid = null; touchAxis.x = touchAxis.y = 0; knob.style.transform = ''; };
  stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
  function moveStick(e) {
    const b = stick.getBoundingClientRect(); let dx = e.clientX - (b.left + r), dy = e.clientY - (b.top + r);
    const l = Math.hypot(dx, dy); if (l > 45) { dx *= 45 / l; dy *= 45 / l; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; touchAxis.x = dx / 45; touchAxis.y = -dy / 45;
  }
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') TUT.teclado = false; }, true);
  addEventListener('keydown', () => { TUT.teclado = true; });   // tablet com teclado: os textos acompanham o que a pessoa usa
  const hold = (id, code) => { const b = document.getElementById(id); b.addEventListener('pointerdown', e => { e.preventDefault(); pressed[code] = true; keys[code] = true; }); const up = () => { keys[code] = false; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); };
  hold('tAct', 'KeyE'); hold('tJump', 'Space'); hold('tDuck', 'KeyC');
  let lid = null, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; lid = e.pointerId; lx = e.clientX; ly = e.clientY; });
  canvas.addEventListener('pointermove', e => { if (e.pointerId !== lid) return; camYaw -= (e.clientX - lx) * 0.006; camPitch = clamp(camPitch + (e.clientY - ly) * 0.004, -0.15, 1.2); lx = e.clientX; ly = e.clientY; lastLook = clock; });
  canvas.addEventListener('pointerup', e => { if (e.pointerId === lid) lid = null; });
}

/* ---------- HUD ---------- */
const $ = id => document.getElementById(id);
const hud = { now: $('sNow'), total: $('sTotal'), best: $('sBest'), spd: $('spd'), mode: $('mode'), hint: $('hint'), wave: $('wave'), pops: $('pops') };
let hintCache = '', modeCache = '';
/* No celular as dicas falam dos botões da tela, não das teclas. O círculo da esquerda vira seta (↑ rema, ← → vira). */
const noDedo = t => t.replace(/corra \(<b>Shift<\/b>\) e aperte/, 'corra e toque em').replace(/aperte <b>/g, 'toque em <b>').replace(/aperte (?=ESPAÇO|B\b)/g, 'toque em ')
  .replace(/<b>E<\/b> pegar a prancha/, 'Toque em <b>Prancha</b> para pegar').replace(/<b>E<\/b> larga/, '<b>Largar</b> deixa').replace(/<b>E<\/b>( sai| para sair)?/g, (m, q) => '<b>Sair</b>' + (q === ' sai' ? '' : q || ''))
  .replace(/<b>ESPAÇO<\/b> ficar de pé/, 'Toque em <b>Em pé</b>').replace(/<b>ESPAÇO<\/b>/g, () => '<b>' + (S.mode === 'wipe' ? '↑' : S.mode === 'paddle' ? (S.canCatch ? 'Em pé' : 'Furar') : S.mode === 'ride' ? 'Aéreo' : 'Skim') + '</b>').replace(/<b>↑<\/b> ou <b>↑<\/b>/, '<b>↑</b>')
  .replace(/ESPAÇO/g, 'Furar').replace(/<b>A\/D<\/b>/g, '<b>←\u00a0→</b>').replace(/<b>W<\/b>/g, '<b>↑</b>').replace(/<b>S<\/b>/g, '<b>↓</b>').replace(/<b>Ctrl<\/b> abaixa/, '<b>Abaixar</b> encolhe').replace('<b>↑</b> ou <b>↑</b>', '<b>↑</b>')
  .replace(/ \(B\)/, '').replace(/reme com W/, 'reme para a praia').replace(/ \(W\)/, ' (↑)').replace('toque em B', 'veja em Prancha');
function setHint(html) { if (IS_TOUCH && !TUT.teclado) html = noDedo(html); if (html !== hintCache) { hud.hint.innerHTML = html; hintCache = html; } }
function setMode(label, cls) { const k = label + cls; if (k !== modeCache) { hud.mode.textContent = label; hud.mode.className = cls; modeCache = k; } }
function pop(text, sub = '', bad = false) {
  const d = document.createElement('div'); d.className = 'pop' + (bad ? ' bad' : ''); d.textContent = text;
  if (sub) { const s = document.createElement('small'); s.textContent = IS_TOUCH && !TUT.teclado ? noDedo(sub) : sub; d.appendChild(s); }
  hud.pops.appendChild(d); setTimeout(() => d.remove(), 1800);
  while (hud.pops.children.length > 3) hud.pops.firstChild.remove();
  // os outros jogadores veem as suas manobras e vacas no canto da tela
  if (/Vaca|Tub|Aéreo|Melhor|Floater|Batida|Cutback|Rasgada|Furou|Drop|Nota|Hang|Ollie|Wrap|Giro/.test(text) && typeof netEvent === 'function') netEvent(text, sub, bad);
}
const fmt = n => Math.round(n).toLocaleString('pt-BR');

/* ---------- Áudio ---------- */
let audio = null, muted = false;
function startAudio() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    const wbuf = ctx.createBuffer(1, len, ctx.sampleRate), wd = wbuf.getChannelData(0); for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;
    const master = ctx.createGain(); master.gain.value = 0.9;
    const agua = ctx.createBiquadFilter(); agua.type = 'lowpass'; agua.frequency.value = 20000; agua.Q.value = 0.4;   // cabeça debaixo d'água: tudo abafado
    master.connect(agua); const freio = ctx.createDynamicsCompressor(); freio.threshold.value = -14; freio.ratio.value = 5; agua.connect(freio); freio.connect(ctx.destination);
    // ronco grave de estar embaixo da onda
    const roncoF = ctx.createBiquadFilter(); roncoF.type = 'lowpass'; roncoF.frequency.value = 130; const roncoG = ctx.createGain(); roncoG.gain.value = 0;
    const src = (b) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
    const surfF = ctx.createBiquadFilter(); surfF.type = 'lowpass'; surfF.frequency.value = 700; const surfG = ctx.createGain(); surfG.gain.value = 0.1;
    src(buf).connect(surfF); surfF.connect(surfG); surfG.connect(master);
    const hissF = ctx.createBiquadFilter(); hissF.type = 'highpass'; hissF.frequency.value = 1800; const hissG = ctx.createGain(); hissG.gain.value = 0;
    src(wbuf).connect(hissF); hissF.connect(hissG); hissG.connect(master);
    const windF = ctx.createBiquadFilter(); windF.type = 'bandpass'; windF.frequency.value = 380; windF.Q.value = 0.6; const windG = ctx.createGain(); windG.gain.value = 0.03;
    src(wbuf).connect(windF); windF.connect(windG); windG.connect(master);
    src(buf).connect(roncoF); roncoF.connect(roncoG); roncoG.connect(ctx.destination);
    audio = { ctx, master, agua, roncoG, buf, wbuf, bateu: new Set(), surfG, surfF, hissG, windG, windF };
  } catch (e) { audio = null; }
}
function splashSound(big = 1) {
  if (!audio || muted) return;
  const { ctx, master } = audio; const len = ctx.sampleRate * 1.2; const b = ctx.createBuffer(1, len, ctx.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
  const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; const g = ctx.createGain(); g.gain.value = 0.5 * big;
  s.connect(f); f.connect(g); g.connect(master); s.start();
}
/* O lábio batendo na água: um baque grave que cai de tom, o estouro da espuma e o chiado que sobra. Cada onda sai
   diferente (tamanho, distância e um pouco de acaso no tom). */
function baqueOnda(H, dist, lado) {
  const { ctx, master, buf, wbuf } = audio, t = ctx.currentTime + 0.02 + Math.min(dist / 340, 0.4), g0 = clamp(H / 5, 0.12, 1.5) * clamp(16 / (dist + 12), 0.05, 1), gr = clamp(H / 6, 0.4, 2.2), v = 0.93 + Math.random() * 0.14;
  if (g0 < 0.03) return;
  const saida = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (saida.pan) saida.pan.value = clamp(lado, -0.7, 0.7); saida.connect(master);
  const cam = (b, tipo, f0, f1, vol, ata, dura) => {
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = v; const f = ctx.createBiquadFilter(); f.type = tipo; f.Q.value = 0.5; f.frequency.setValueAtTime(f0 * v, t); f.frequency.exponentialRampToValueAtTime(f1 * v, t + dura);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + ata); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    s.connect(f); f.connect(g); g.connect(saida); s.start(t, Math.random() * 1.2); s.stop(t + dura + 0.05);
  };
  const longe = clamp(dist / 80, 0, 1);
  cam(buf, 'lowpass', 190 / Math.sqrt(gr), 55 / Math.sqrt(gr), 6.5 * g0, 0.03 + 0.03 * gr, 0.9 + 0.5 * gr);
  cam(wbuf, 'lowpass', lerp(2600, 900, longe), 420, 0.85 * g0, 0.09 + 0.05 * gr, 1.1 + 0.6 * gr);
  if (longe < 0.7) cam(wbuf, 'highpass', 2600, 4200, 0.14 * g0, 0.25, 1.8 + 0.5 * gr);
}
let lastCrash = 0;
function updateAudio(dt) {
  let crash = 0;
  for (const w of W) {
    if (w.zc < SHORE - 5) continue;
    const a = brokenAge(w, S.pos.x);
    if (a < 0 || a > 5) continue;
    const intensity = (1 - smooth(1.5, 5, a)) * (0.6 + 0.6 * smooth(0.9, 1.3, a)) * w.mult * smooth(SHORE - 5, SHORE + 8, w.zc);
    const dist = Math.abs(S.pos.z - w.zc) + 6;
    crash += intensity * 18 / dist;
  }
  lastCrash = crash;
  if (!audio) return;
  const t = audio.ctx.currentTime;
  const fundo = camera.position.y < waterH(camera.position.x, camera.position.z) - 0.12;
  audio.agua.frequency.setTargetAtTime(fundo ? 380 : 20000, t, fundo ? 0.04 : 0.09); audio.roncoG.gain.setTargetAtTime(muted || !fundo ? 0 : 0.35 + 0.35 * Math.min(crash, 1.4), t, 0.12);
  if (!muted && !REPLAY.on) for (const w of W) {
    const a = brokenAge(w, S.pos.x) - w.land; if (a < 0 || a > 0.35 || w.zc < SHORE - 3 || audio.bateu.has(w.n)) continue;
    audio.bateu.add(w.n); if (audio.bateu.size > 40) audio.bateu.clear();
    baqueOnda(waveAt(S.pos.x, w.zc, _lw).h, Math.abs(S.pos.z - w.zc), Math.sin(Math.atan2(S.pos.x - w.x0, 8)) * 0.3);
  }
  const speed = S.mode === 'ride' ? Math.hypot(S.vx, S.vz) : 0;
  audio.surfG.gain.setTargetAtTime(muted ? 0 : 0.05 + Math.min(crash, 1.4) * 0.22, t, 0.3);
  audio.surfF.frequency.setTargetAtTime(500 + Math.min(crash, 1.2) * 900, t, 0.3);
  audio.hissG.gain.setTargetAtTime(muted ? 0 : (S.mode === 'ride' ? clamp(speed / 18, 0, 1) * 0.07 : 0), t, 0.15);
  audio.windG.gain.setTargetAtTime(muted ? 0 : 0.02 + 0.035 * clamp(ENV.kmh / 22, 0, 1) + 0.05 * ENV.rain + 0.02 * Math.sin(t * 0.3) + (S.mode === 'air' ? 0.05 : 0), t, 0.5);
}

/* ---------- Iluminação / hora do dia ---------- */
function applyPreset(k) {
  presetKey = k; const p = PRESETS[k];
  skyU.uZenith.value.set(p.zenith); skyU.uHorizon.value.set(p.horizon); skyU.uSunDir.value.copy(p.sun); skyU.uSunColor.value.set(p.sunColor);
  waterU.uDeep.value.set(p.deep); waterU.uShallow.value.set(p.shallow); waterU.uFogColor.value.set(p.horizon);
  for (const m of [water.material, farWater.material]) { m.uniforms.uDeep.value.set(p.deep); m.uniforms.uShallow.value.set(p.shallow); m.uniforms.uFogColor.value.set(p.horizon); }
  scene.fog.color.set(p.horizon);
  sun.color.set(p.light); sun.intensity = p.lightI; hemi.color.set(p.hemiSky); hemi.groundColor.set(p.hemiGround); hemi.intensity = p.hemiI;
  skyU.uNuvCor.value.set(p.cloud);
  wxCloud = -1;
  $('bTime').textContent = (k === 'dusk' ? 'Meio-dia' : 'Fim de tarde') + ' (T)';
  document.querySelector('.eyebrow').textContent = 'Praia do Farol · ' + p.name.toLowerCase();
}
applyPreset('dusk');
function menuOpen(open) {
  const m = $('menu'), on = open === undefined ? m.hidden : !!open;
  m.hidden = !on; $('bMenu').setAttribute('aria-expanded', String(on));
}
$('bMenu').addEventListener('click', e => { e.stopPropagation(); menuOpen(); });
for (const id of ['bFull', 'bHelp', 'bSet', 'bMp']) $(id).addEventListener('click', () => menuOpen(false));
addEventListener('pointerdown', e => { if (!$('menu').hidden && !e.target.closest('#menu') && !e.target.closest('#bMenu')) menuOpen(false); });
$('bTime').addEventListener('click', () => applyPreset(presetKey === 'dusk' ? 'noon' : 'dusk'));
$('bSound').addEventListener('click', toggleMute);
$('bHelp').addEventListener('click', () => { $('help').hidden = !$('help').hidden; });
function applyWeather() {
  if (ODD.cursed) return;
  const p = PRESETS[presetKey], c = ENV.cloud, r = ENV.rain;
  if (Math.abs(c - wxCloud) < 0.003) return; wxCloud = c;
  const g = c * 0.75;
  skyU.uZenith.value.set(p.zenith).lerp(GREY_Z, g);
  skyU.uHorizon.value.set(p.horizon).lerp(GREY_H, g * 0.85);
  skyU.uSunColor.value.set(p.sunColor).multiplyScalar(1 - 0.7 * c);
  const hz = skyU.uHorizon.value;
  for (const m of [water.material, farWater.material]) m.uniforms.uFogColor.value.copy(hz);
  waterU.uFogColor.value.copy(hz); scene.fog.color.copy(hz);
  scene.fog.near = lerp(140, 50, r); scene.fog.far = lerp(900, 380, r);
  waterU.uFogNear.value = scene.fog.near; waterU.uFogFar.value = scene.fog.far;
  for (const m of [water.material, farWater.material]) { m.uniforms.uFogNear.value = scene.fog.near; m.uniforms.uFogFar.value = scene.fog.far; }
  sun.intensity = p.lightI * (1 - 0.6 * c); hemi.intensity = p.hemiI * (1 + 0.25 * c);
  skyU.uNuvCor.value.set(p.cloud).lerp(GREY_H, c * 0.75).multiplyScalar(1 - 0.28 * c); skyU.uNuvC.value.x = c;
}
function toggleMute() { muted = !muted; $('bSound').textContent = 'Som: ' + (muted ? 'desligado' : 'ligado') + ' (M)'; }

/* ---------- Pontos, combo e notas dos juízes ----------
   Combo: manobra até 2,5 s depois da anterior sobe o multiplicador (×1,25 … ×2). Ao fim de cada onda os juízes dão
   uma nota de 0 a 10, como num campeonato: pontos da onda, variedade, tubo, tamanho da onda e se você completou.
   A bateria soma as duas melhores notas. */
function award(r, name, pts, sub) {
  r.combo = r.time - (r.lastMove ?? -9) < 2.5 ? Math.min(2, (r.combo || 1) + 0.25) : 1;
  r.lastMove = r.time;
  const total = Math.round(pts * r.combo);
  r.pts += total; r.tricks++;
  const cb = r.combo > 1 ? ' · combo ×' + String(r.combo).replace('.', ',') : '';
  pop(name, '+' + fmt(total) + cb + (sub ? ' · ' + sub : ''));
  return total;
}
function judgeScore(r, reason) {
  const variety = Object.keys(r.moves).length;
  let s = 10 * (1 - Math.exp(-r.pts / 2600));
  s += Math.min(0.8, (r.H || 0) / 18) + Math.min(0.6, variety * 0.15) + (r.maxTube > 1 ? Math.min(0.8, r.maxTube * 0.25) : 0);
  if (reason === 'wipe') s *= 0.45;
  if (r.time < 3) s *= 0.6;
  return clamp(Math.round(s * 100) / 100, 0.1, 10);
}
const fmtNota = v => v.toFixed(2).replace('.', ',');
const NOTES = [];
const heatScore = () => { const t = [...NOTES].sort((a, b) => b - a); return (t[0] || 0) + (t[1] || 0); };

/* ---------- Desafios ---------- */
const CHALLENGES = [
  { k: 'onda', name: 'Primeira onda', desc: 'Termine uma onda sem tomar vaca' },
  { k: 'tubo2', name: 'Lá dentro', desc: 'Fique 2 s dentro do tubo' },
  { k: 'aereo360', name: 'Giro completo', desc: 'Aterrisse um aéreo de 360°' },
  { k: 'variedade', name: 'Repertório', desc: 'Faça 4 manobras diferentes na mesma onda' },
  { k: 'nota8', name: 'Nota alta', desc: 'Tire nota 8 ou mais numa onda' },
  { k: 'furou5', name: 'Passando a arrebentação', desc: 'Fure 5 ondas com duck dive', goal: 5 },
  { k: 'gigante', name: 'Gigante', desc: 'Surfe uma onda de 15 m ou mais no Canhão' },
  { k: 'bico', name: 'Hang ten', desc: 'Ande no bico da Long por 2 s' },
  { k: 'wrap', name: 'Skimboard', desc: 'Vá de skim pela areia e entre numa onda da beira' },
  { k: 'praias', name: 'Viajante', desc: 'Surfe uma onda em 3 praias diferentes', goal: 3 }
];
const PROG = { done: {}, count: {}, beaches: [] };
try { const p = JSON.parse(localStorage.getItem('mare-dourada-desafios') || '{}'); if (p && typeof p === 'object') { Object.assign(PROG.done, p.done || {}); Object.assign(PROG.count, p.count || {}); if (Array.isArray(p.beaches)) PROG.beaches = p.beaches.filter(b => BEACHES[b]); } } catch (e) { }
function saveProg() { try { localStorage.setItem('mare-dourada-desafios', JSON.stringify(PROG)); } catch (e) { } }
const doneCount = () => CHALLENGES.filter(c => PROG.done[c.k]).length;
function chDone(k) {
  const c = CHALLENGES.find(x => x.k === k); if (!c || PROG.done[k]) return;
  const before = doneCount();
  PROG.done[k] = true; saveProg();
  setTimeout(() => pop('Desafio cumprido!', c.name), 700);
  const now = doneCount();
  for (const p of PAINTS) if (p.need > before && p.need <= now) setTimeout(() => pop('Pintura nova!', p.name + ' · aperte B'), 1500);
  if (typeof netEvent === 'function') netEvent('Desafio: ' + c.name, '', false);
  if (!$('boardSheet').hidden) boardRender();
}
function chCount(k, n = 1) {
  const c = CHALLENGES.find(x => x.k === k); if (!c || PROG.done[k]) return;
  PROG.count[k] = (PROG.count[k] || 0) + n; saveProg();
  if (PROG.count[k] >= (c.goal || 1)) chDone(k);
}
function chBeach(b) {
  if (!PROG.beaches.includes(b)) { PROG.beaches.push(b); saveProg(); }
  PROG.count.praias = PROG.beaches.length;
  if (PROG.beaches.length >= 3) chDone('praias');
}

/* ---------- Janela da prancha e dos desafios (B) ---------- */
function boardOpen(open) {
  const el = $('boardSheet'); el.hidden = open === undefined ? !el.hidden : !open;
  if (!el.hidden) { boardRender(); if (document.pointerLockElement) document.exitPointerLock(); }
}
function boardRender() {
  const box = $('boardBody'); if (!box) return;
  box.textContent = '';
  const sec = (title) => { const s = document.createElement('section'); const h = document.createElement('h3'); h.textContent = title; s.appendChild(h); box.appendChild(s); return s; };
  const chip = (parent, title, sub, pressed, disabled, fn) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(pressed)); b.disabled = disabled;
    const t = document.createElement('b'); t.textContent = title; const d = document.createElement('span'); d.textContent = sub; b.append(t, d);
    b.addEventListener('click', fn); parent.appendChild(b); return b;
  };
  const s1 = sec('Prancha'); const g1 = document.createElement('div'); g1.className = 'chips'; s1.appendChild(g1);
  for (const k of Object.keys(BOARDS)) chip(g1, BOARDS[k].name, BOARDS[k].desc, CFG.board === k, false, () => { CFG.board = k; saveCfg(); applyBoardLook(board, CFG.board, CFG.paint); boardRender(); });
  const s2 = sec('Pintura'); const g2 = document.createElement('div'); g2.className = 'chips'; s2.appendChild(g2);
  const n = doneCount();
  for (const p of PAINTS) chip(g2, p.name, p.need > n ? 'faltam ' + (p.need - n) + ' desafios' : (p.need ? 'liberada' : 'de fábrica'), CFG.paint === p.k, p.need > n, () => { CFG.paint = p.k; saveCfg(); applyBoardLook(board, CFG.board, CFG.paint); boardRender(); });
  const s5 = sec('Surfista'), g5 = document.createElement('div'); g5.className = 'chips'; s5.appendChild(g5);
  VISUAIS.forEach((v, i) => chip(g5, v.nome, v.d, CFG.visual === i, false, () => { CFG.visual = i; saveCfg(); vesteMeu(); boardRender(); }));
  const s6 = sec('Roupa'), g6 = document.createElement('div'); g6.className = 'chips cores'; s6.appendChild(g6);
  ROUPAS.forEach((r, i) => { const b = chip(g6, r.n, '', CFG.roupa === i, false, () => { CFG.roupa = i; saveCfg(); vesteMeu(); boardRender(); }), a = document.createElement('i'); a.style.background = 'linear-gradient(90deg,#' + r.c[0].toString(16).padStart(6, '0') + ' 65%,#' + r.c[1].toString(16).padStart(6, '0') + ' 65%)'; b.querySelector('span').replaceWith(a); });
  const s3 = sec('Desafios · ' + n + '/' + CHALLENGES.length); const ul = document.createElement('ul'); ul.className = 'chlist'; s3.appendChild(ul);
  for (const c of CHALLENGES) {
    const li = document.createElement('li'); if (PROG.done[c.k]) li.className = 'ok';
    const t = document.createElement('b'); t.textContent = (PROG.done[c.k] ? '✓ ' : '') + c.name;
    const d = document.createElement('span'); d.textContent = c.desc + (c.goal && !PROG.done[c.k] ? ' (' + Math.min(PROG.count[c.k] || 0, c.goal) + '/' + c.goal + ')' : '');
    li.append(t, d); ul.appendChild(li);
  }
  const s4 = sec('Bateria'); const p4 = document.createElement('p'); p4.className = 'note';
  p4.textContent = NOTES.length ? 'Notas: ' + NOTES.map(fmtNota).join(' · ') + ' · bateria (2 melhores) = ' + fmtNota(heatScore()) : 'Surfe uma onda para receber a primeira nota dos juízes.';
  s4.appendChild(p4);
}

/* ---------- Física da surfada ----------
   Quem surfa escorrega numa rampa de água que anda. Aqui a conta é feita junto com a onda (tudo anda a C para a
   praia, então a onda fica parada e a água é que corre por baixo da prancha, parede acima):
   - peso: puxa parede abaixo. Descer troca altura por velocidade e subir devolve, como num half-pipe;
   - água: sobe a parede e empurra a prancha para cima, mais forte embaixo do que perto da crista. É por isso que
     existe uma linha onde a prancha se equilibra e corre de lado sozinha (o trim);
   - quilhas e borda: não deixam escorregar de lado, até certo limite (passou dele, a rabeta solta);
   - a superfície: a prancha não atravessa a água; se a parede acaba debaixo dela, ela voa. */
const GSURF = 13.5, _n1 = { h: 0, x: 0, y: 1, z: 0, gx: 0, gz: 0 }, _n2 = { h: 0, x: 0, y: 1, z: 0, gx: 0, gz: 0 };
function surfN(x, z, o) {
  const e = 0.28, h = waterH(x, z); let gx = (waterH(x + e, z) - waterH(x - e, z)) / (2 * e), gz = (waterH(x, z + e) - waterH(x, z - e)) / (2 * e);
  const g = Math.hypot(gx, gz); if (g > 3.6) { gx *= 3.6 / g; gz *= 3.6 / g; }
  const s = 1 / Math.sqrt(1 + gx * gx + gz * gz); o.h = h; o.gx = gx; o.gz = gz; o.x = -gx * s; o.y = s; o.z = -gz * s; return o;
}
/* Onde o surfista está na onda, medido no desenho dela: u = quanto à frente da crista (em comprimentos da onda),
   f = altura na parede (0 pé, 1 crista), teto = lábio por cima da cabeça (metros livres; 99 = céu aberto). */
const _wp = { w: null, i: -1, a: -9, ph: -9, hc: 0, A: 0.5, L: 1, d: 99, front: 99, u: -9, f: 0, teto: 99, ld: 1 };
function wavePos(x, z, y) {
  const o = _wp; o.w = null; o.i = -1; o.a = -9; o.ph = -9; o.hc = 0; o.A = 0.5; o.L = 1; o.d = 99; o.front = 99; o.u = -9; o.f = 0; o.teto = 99; o.ld = 1;
  let best = 1e9;
  for (let i = 0; i < 3; i++) { const c = colW(i, x); if (c.A < 0.12) continue; const fr = c.zc - z; if (fr > -0.9 * c.L - 1 && fr < best && fr < 60) { best = fr; o.i = i; } }
  if (o.i < 0) return o;
  const c = colW(o.i, x), w = W[o.i], base = LEVEL * (1 - smooth(40, 120, z));
  o.w = w; o.a = c.a; o.ph = c.ph; o.hc = c.hc; o.A = Math.max(c.A, 0.3); o.L = c.L; o.front = c.zc - z; o.d = -o.front; o.u = o.front / c.L; o.ld = w.land;
  o.f = clamp((y - base) / o.A, -0.2, 1.3);
  if (c.hc > 0.5 && c.ph > 0.05 && c.ph < 1.78 && o.u > OP.u0 && o.u < OP.u1) { const t = tabU(oCe, c.ph, o.u) / 150; if (t < 1.35) o.teto = t * c.A + base - y; }
  return o;
}
// lábio por cima de um ponto do mar: altura de baixo e de cima da lâmina (null se ali é céu aberto)
const _lp = { lo: 0, hi: 0 };
function lipAt(x, z) {
  for (let i = 0; i < 3; i++) {
    const c = colW(i, x); if (c.hc < 0.3 || c.A < 0.5 || c.ph < 0.05 || c.ph > 1.78) continue;
    const u = (c.zc - z) / c.L; if (u < -0.4 || u > 1.7) continue;
    const t = tabU(oCe, c.ph, u) / 150; if (t > 1.3) continue;
    const base = LEVEL * (1 - smooth(40, 120, z)); _lp.lo = t * c.A + base; _lp.hi = Math.max(_lp.lo + 0.15, (tabU(oEn, c.ph, u) / 200 - 0.1) * c.A + base); return _lp;
  }
  return null;
}
// água correndo parede acima, vista de quem anda junto com a onda
function waterFlow(n, wp, foam, out) {   // foam: água branca já anda com a onda, quase não corre
  const q = clamp(wp.f, 0, 1), up = 0.48 * Math.sqrt(9.8 * wp.A), v = lerp(C * Math.max(1, Math.sqrt(wp.A / 4.5)), Math.max(up, 2.2), wp.u > -0.05 ? q : 0) * (1 - 0.85 * clamp((foam - 0.55) * 1.6, 0, 1) * (wp.ph > 1.15 ? 1 : 0));
  const k = n.z; out.set(-n.x * k, -n.y * k, 1 - n.z * k); return out.normalize().multiplyScalar(v);   // para trás (z+), encostado na superfície
}
const _up = new V3(), _f = new V3(), _r = new V3(), _u = new V3(), _w = new V3(), _a = new V3(), _nv = new V3();
function boardDir(yaw, n, out) { const x = Math.sin(yaw), z = Math.cos(yaw); return out.set(x, n.gx * x + n.gz * z, z).normalize(); }
/* Um quadro de física. S.v = velocidade junto com a onda (3D, encostada na água). Devolve o que aconteceu. */
function surfMove(dt, turn, o) {
  const v = S.v, steps = Math.max(1, Math.ceil(dt * 120)), h = dt / steps; let voou = 0, slip = 0;
  S.pos.z -= C * dt;                                              // a onda andou: vai junto
  let n = surfN(S.pos.x, S.pos.z, _n1);
  for (let k = 0; k < steps; k++) {
    boardDir(S.heading, n, _f); _nv.set(n.x, n.y, n.z);
    if (turn) { _f.applyAxisAngle(_nv, turn * h); S.heading = Math.atan2(_f.x, _f.z); }
    _r.crossVectors(_nv, _f);
    const wp = wavePos(S.pos.x, S.pos.z, n.h); waterFlow(n, wp, waveAt(S.pos.x, S.pos.z).foam, _u);
    _w.copy(v).sub(_u); const wf = _w.dot(_f), wr = _w.dot(_r);
    // peso encostado na parede
    _a.set(0, -GSURF, 0).addScaledVector(_nv, GSURF * n.y);
    // arrasto ao longo da prancha: pouco quando plana
    const aw = Math.abs(wf); let drag = o.c0 * wf + o.c1 * wf * aw + (o.brake || 0) * Math.sign(wf) * Math.min(1, aw);
    _a.addScaledVector(_f, -drag + (o.thrust || 0));
    // quilhas: seguram de lado até o limite
    let lat = -o.grip * wr; const lm = o.hold; if (lat > lm) { slip += (lat - lm); lat = lm; } else if (lat < -lm) { slip += (-lat - lm); lat = -lm; }
    _a.addScaledVector(_r, lat);
    v.addScaledVector(_a, h); v.addScaledVector(_nv, -v.dot(_nv));
    // teto macio: perto do topo, o embalo de subir vira embalo de lado (só para a prancha sob os pés de quem surfa)
    const st2 = 1 - n.y * n.y;
    if (o.sobeA > 0.5 && st2 > 0.012 && wp.u > -0.3 && wp.u < 3) {
      const st = Math.sqrt(st2), cabe = o.topo - wp.f, vc = cabe > 0 ? Math.sqrt(9 * o.sobeA * cabe) : 3.2 * cabe * Math.sqrt(o.sobeA);
      _up.set(-n.x * n.y / st, st, -n.z * n.y / st); const vu = v.dot(_up), sobra = vu - vc / Math.max(st, 0.35);
      if (sobra > 0) { const m = v.length(), t = sobra * (1 - Math.exp(-9 * h)); v.addScaledVector(_up, -t); const m2 = v.length(); if (vu > 0 && m2 > 1) v.multiplyScalar(lerp(1, Math.min(m / m2, 1.1), 0.7)); }
    }
    S.pos.x = clamp(S.pos.x + v.x * h, -BH, BH); S.pos.z = clamp(S.pos.z + v.z * h, -95, Z0 - 20);
    n = surfN(S.pos.x, S.pos.z, k & 1 ? _n1 : _n2);
    _nv.set(n.x, n.y, n.z); const sp = v.length(), vn = v.dot(_nv);
    if (vn > 0 && sp > 1) { const falta = vn / h - GSURF * n.y; if (falta > 0) voou = Math.max(voou, vn); }
    v.addScaledVector(_nv, -vn); const s2 = v.length(); if (s2 > 1e-3) v.multiplyScalar(Math.min(sp / s2, 1.6));
  }
  const vm = o.vmax; { const s = v.length(); if (s > vm) v.multiplyScalar(vm / s); }
  S.vx = v.x; S.vz = v.z - C; S.climb = v.y;
  o.voou = voou; o.slip = slip / steps; o.n = n; return o;
}
function surfEnter() { const n = surfN(S.pos.x, S.pos.z, _n1); S.v = S.v || new V3(); S.v.set(S.vx, 0, S.vz + C); S.v.y = n.gx * S.v.x + n.gz * S.v.z; const m = S.v.length(), t = Math.hypot(S.vx, S.vz) + 1; if (m > Math.max(t, 6)) S.v.multiplyScalar(Math.max(t, 6) / m); }

/* ---------- Regras de surf ---------- */
function nearestWave(x, z) {
  let tw = null, bestF = 1e9;
  for (const w of W) { const f = crestZ(w, x) - z; if (f > -3 && f < bestF) { bestF = f; tw = w; } }
  return tw;
}
const Q_PRONE = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
const Q_STANCE = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0));
function newRide() {
  const tw = nearestWave(S.pos.x, S.pos.z);
  return { pts: 0, time: 0, tricks: 0, top: 0, moves: {}, combo: 1, lastMove: -9, maxTube: 0, noseT: 0, H: tw ? colW(W.indexOf(tw), S.pos.x).A : 0, beach: waveCfg().beach };
}
function startRide() {
  // como foi a entrada na onda
  const g = grad(S.pos.x, S.pos.z), gl = Math.hypot(g.gx, g.gz);
  const tw = nearestWave(S.pos.x, S.pos.z);
  let late = false;
  if (tw) {
    const n0 = surfN(S.pos.x, S.pos.z, _n1), wp = wavePos(S.pos.x, S.pos.z, n0.h), decl = Math.hypot(n0.gx, n0.gz);
    if (wp.hc > 0.5 && wp.A > 1.3 && wp.ph > 0.42 && wp.ph < 1 && wp.u < 0.3 && wp.f > 0.72) {
      S.ride = newRide();
      rig.add(hero); wipeout('desceu junto com o lábio (por cima da bancada)', 'falls'); return;
    }
    if (decl > 1.15) {
      const dhx = -n0.gx / decl, dhz = -n0.gz / decl;
      const straight = Math.abs(Math.sin(S.heading) * dhx + Math.cos(S.heading) * dhz);
      if (straight > 0.9 && decl > (CFG.board === 'gun' || CFG.board === 'body' ? 3.4 : 3.0) && wp.ph > 0.5 && wp.f > 0.66 && wp.A > 2) {
        S.ride = newRide();
        rig.add(hero); wipeout('o bico enterrou no drop', 'nose'); return;
      }
      late = true;
    }
  }
  S.mode = 'ride';
  rig.add(hero);
  S.popQ0 = hero.quaternion.clone(); S.popP0 = hero.position.clone();
  S.proneRide = !!curBoard().prone;
  { const wq = wavePos(S.pos.x, S.pos.z, waterH(S.pos.x, S.pos.z)), sp = wq.w && wq.a < 0.2 && wq.f < 0.6 ? Math.max(C * lerp(0.86, 1.05, smooth(0.25, 0.6, wq.f)), Math.min(Math.hypot(S.vx, S.vz), C)) : Math.max(C + 0.8, Math.hypot(S.vx, S.vz) + 1.2); S.vx = Math.sin(S.heading) * sp; S.vz = Math.cos(S.heading) * sp; }
  surfEnter(); S.av = 0; S.foamT = 0; S.suckT = 0; S.hitT = 0; S.slipT = 0; S.autoCr = 0;
  S.ride = newRide();
  if (S.proneRide) { S.ride.time = 0.5; hero.quaternion.copy(Q_PRONE); hero.position.set(0, 0.15, -0.5); }   // deitado: sem levantar
  S.carveT = 0; S.lostT = 0; S.tubeT = 0; S.turn = null; S.pumpPh = 0; S.floatT = 0;
  recRideStart();
  if (late) award(S.ride, 'Drop atrasado!', 250);
  else pop('Dropou!');
  splashSound(0.5);
}

function endRide(reason) {
  const r = S.ride; if (!r) return;
  let pts = r.pts;
  if (reason === 'wipe') pts *= 0.5;
  pts = Math.round(pts);
  S.total += pts;
  if (r.time > 1 && !r.skim) {
    const nota = judgeScore(r, reason); NOTES.push(nota); if (NOTES.length > 40) NOTES.shift();
    setTimeout(() => pop('Nota ' + fmtNota(nota), reason === 'wipe' ? 'a vaca derrubou a nota' : 'bateria ' + fmtNota(heatScore())), 400);
    if (nota >= 8) chDone('nota8');
    if (reason !== 'wipe' && r.time > 2 && pts > 0) { chDone('onda'); chBeach(r.beach || 'farol'); }
  }
  if (pts > S.best) { S.best = pts; try { localStorage.setItem('mare-dourada-best-novo', String(pts)); } catch (e) { } if (pts > 200) pop('Melhor onda!', fmt(pts) + ' pontos'); }
  else if (reason !== 'wipe') pop('+' + fmt(pts), reason === 'skim' ? 'skim' : reason === 'shore' ? 'até a beira' : reason === 'kick' ? 'saiu da onda' : 'a onda passou');
  recRideEnd(r, reason);
  S.ride = null;
}
// kind: 'lip' (o lábio caiu em cima), 'close' (tubo/onda fechou), 'foam' (espuma), 'rail' (rabeta), 'nose' (bico enterrou), 'air'
function wipeout(msg, kind = 'lip') {
  if (MODS.noWipe) { if (S.mode === 'air') { S.mode = 'ride'; S.vy = 0; } return; }   // brecha: nunca toma vaca
  endRide('wipe');
  const fromAir = S.mode === 'air';
  const vx = S.vx || 0, vz = S.vz || 0, vy = fromAir ? S.vy : 0;
  S.mode = 'wipe'; S.duck = null; S.rec = null;
  // tempo de caldo: onda maior te segura mais (caldo de 1 m dura ~1,6 s; de 6 m, ~3 s)
  const twW = nearestWave(S.pos.x, S.pos.z), Hw = twW ? Math.max(colW(W.indexOf(twW), S.pos.x).A, 0.5) : 1;
  let holdT = 2, carry = null;
  if (kind === 'falls' && twW) { carry = { n: twW.n, t: 0, max: twW.land * 1.3 + 0.6 }; holdT = clamp(1.6 + 0.24 * Hw, 1.8, 4.8); }
  else if (kind === 'falls') kind = 'lip';
  if (kind === 'lip' || kind === 'close') holdT = clamp(1.3 + 0.2 * Hw, 1.6, 4.2);
  let throwV, spin;
  if (kind === 'falls') { throwV = new V3(0, C * 0.6, -C * 0.3); spin = new V3(-4, rs(1), rs(1)); }   // sugado parede acima
  else if (kind === 'lip' || kind === 'close') { throwV = new V3(rs(0.8), -2.5, -4.5); spin = new V3(-5 - Math.random() * 3, rs(2), rs(2)); }   // por cima da cabeça, para a praia
  else if (kind === 'nose') { throwV = new V3(0, 1.2, Math.sign(vz || 1) * 1.5); spin = new V3(Math.sign(vz || 1) * 6, 0, rs(1)); }   // catapultado pelo bico
  else if (kind === 'rail') { throwV = new V3(Math.sign(vx || 1) * 1.5, 0.8, 0); spin = new V3(rs(1), rs(2), -Math.sign(vx || 1) * 5); }  // cai de lado
  else { throwV = new V3(0, 0.3, -1); spin = new V3(-3 - Math.random() * 2, rs(2), rs(2)); }
  rdStart(vx, vy, vz, { throwV, spin, carry, holdT });
  pop('Vaca!', msg, true);
  splashSound(1);
  dropsT = 1.6; shakeT = 1.0;
  emit(rig.position.x, rig.position.y + 0.3, rig.position.z, 0, 3, 0, 80, 2.5);
}
function enterPaddle(fromWalk) {
  S.mode = 'paddle';
  rig.add(board); board.position.set(0, 0, 0); board.rotation.set(0, 0, 0);
  rig.add(hero); hero.position.set(0, 0.17, -0.62); hero.rotation.set(Math.PI / 2, 0, 0);
  rig.position.set(S.pos.x, waterH(S.pos.x, S.pos.z) + 0.05, S.pos.z);
  if (fromWalk) { S.heading = S.facing; S.speed = 1.2; S.wx = 0; S.wz = 0; }
}
function enterWalk() {
  S.mode = 'walk'; S.vx = S.vz = 0; S.vy = 0;
  scene.add(hero); hero.rotation.set(0, S.facing, 0);
  if (S.hasBoard) { hero.add(board); board.position.set(-0.36, 1.02, 0.05); board.rotation.set(0.05, 0, Math.PI / 2); }
}
/* ---------- Skim (skimboard) ----------
   Na areia molhada a prancha desliza na lâmina d'água: você corre, joga a prancha e pula em cima (a corrida vira
   impulso). A lâmina do espraiamento desliza muito; areia só molhada segura um pouco; na areia seca a prancha trava.
   A inclinação da areia puxa para o mar. Entrando numa onda da beira com velocidade você sobe na parede e passa a
   surfar ("wrap"). ESPAÇO = ollie, A/D no ar = giro. Surfando até a areia rápido, você continua no skim. */
function sandWet(x, z) {
  const xi = Math.floor((x - WET_X0) / WET_DX), zi = Math.floor((z - WET_Z0) / WET_DZ);
  if (xi < 0 || xi >= WET_X || zi < 0 || zi >= WET_Z) return 0;
  return wetVal[zi * WET_X + xi];
}
const skimH = (x, z) => Math.max(terrainH(x, z), waterH(x, z));
function skimRig() {
  rig.add(board); board.position.set(0, 0, 0); board.rotation.set(0, 0, 0);
  rig.add(hero); hero.quaternion.copy(Q_STANCE); hero.position.set(0, 0.04, 0.05);
  S.sk = { air: false, y: 0, vy: 0, spin: 0, slowT: 0, turn: 0, turnOn: false, sp0: 0 };
  S.tubeT = 0; S.turn = null; S.tubeCam = 0;
}
function startSkim() {
  const run = Math.hypot(S.vx, S.vz);
  S.mode = 'skim';
  S.heading = run > 0.5 ? Math.atan2(S.vx, S.vz) : S.facing;
  const sp = Math.min(run * 1.3 + 3, 13.5);                     // impulso: a corrida + o pulo em cima da prancha
  S.vx = Math.sin(S.heading) * sp; S.vz = Math.cos(S.heading) * sp;
  skimRig();
  rig.position.set(S.pos.x, skimH(S.pos.x, S.pos.z) + 0.03, S.pos.z);
  rig.quaternion.setFromAxisAngle(new V3(0, 1, 0), S.heading);
  S.ride = newRide(); S.ride.skim = true;
  pop('Skim!', 'impulso de ' + Math.round(sp * 3.6) + ' km/h');
  splashSound(0.35);
  emit(S.pos.x, skimH(S.pos.x, S.pos.z), S.pos.z, S.vx * 0.2, 1.2, S.vz * 0.2, 14, 0.7);
}
// vindo da onda: chegou na beira rápido e continua deslizando no espraiamento (a onda continua valendo nota)
function toSkim() { S.mode = 'skim'; skimRig(); }
function endSkim(reason) {
  const sp = Math.hypot(S.vx, S.vz);
  endRide(reason);
  S.facing = S.heading; S.y = terrainH(S.pos.x, S.pos.z); S.grounded = true;
  enterWalk();
  S.vx = Math.sin(S.heading) * Math.min(sp, 4); S.vz = Math.cos(S.heading) * Math.min(sp, 4);   // desce correndo
}
function skimFall(msg) {
  if (S.ride) endRide('wipe');
  pop('Vaca!', msg, true); splashSound(0.6); shakeT = 0.6;
  emit(S.pos.x, skimH(S.pos.x, S.pos.z) + 0.1, S.pos.z, S.vx * 0.3, 2, S.vz * 0.3, 30, 1.2);
  S.facing = S.heading; S.y = terrainH(S.pos.x, S.pos.z); S.grounded = true;
  enterWalk(); S.vx = S.vz = 0;
}
function stepSkim(dt, ax, ay, jump, act, tgt) {
  const k = S.sk, r = S.ride; if (r) r.time += dt;
  const x0 = S.pos.x, z0 = S.pos.z;
  const depth = waterH(x0, z0) - terrainH(x0, z0);
  const film = depth > 0.004;
  const wet = film ? 1 : sandWet(x0, z0);
  let sp = Math.hypot(S.vx, S.vz);
  if (!k.air) {
    // curva: mais fechada devagar
    const dHead = -ax * 2.5 * (1 - clamp(sp / 30, 0, 0.4)) * dt;
    S.heading += dHead; k.turn += Math.abs(dHead);
    // gravidade na superfície (areia ou água, o que estiver por cima): a areia desce para o mar
    const e = 0.3, s0 = skimH(x0, z0), gx = (skimH(x0 + e, z0) - s0) / e, gz = (skimH(x0, z0 + e) - s0) / e;
    S.vx += -gx * 9.8 * 0.9 * dt; S.vz += -gz * 9.8 * 0.9 * dt;
    sp = Math.hypot(S.vx, S.vz);
    // atrito: lâmina d'água desliza, areia molhada segura, areia seca trava, água funda afunda a prancha
    // na água funda a prancha PLANA enquanto tem velocidade (atrito baixo); devagar ela afunda e freia forte
    // rápido ela plana longe (dá para chegar na arrebentação da beira e pegar onda); devagar afunda e freia forte
    const mu = depth > 0.3 ? (sp > 4.5 ? 0.9 + depth * 0.9 : sp > 2.5 ? 1.8 + depth * 2 : 2.6 + depth * 4) : film ? 0.3 : lerp(16, 0.9, smooth(0.3, 0.85, wet));
    sp = Math.max(0, sp - (mu + 0.035 * sp) * dt);
    // espuma chegando: a água branca te empurra de volta para a areia (dá para surfar a espuma em pé)
    const foHere = depth > 0.15 ? waveAt(x0, z0, _lw).foam : 0;
    if (foHere > 0.45) {
      const kf = Math.min(1, (foHere - 0.45) * 1.6);
      let vx2 = Math.sin(Math.atan2(S.vx, S.vz)) * sp, vz2 = Math.cos(Math.atan2(S.vx, S.vz)) * sp;
      vz2 += (-C * 0.7 - vz2) * kf * 1.8 * dt;
      S.vx = vx2; S.vz = vz2; sp = Math.hypot(vx2, vz2);
    }
    // a quilha segura: a velocidade segue o bico
    const vAng = Math.atan2(S.vx, S.vz), diff = angDiff(S.heading, vAng);
    const nAng = vAng + diff * (1 - Math.exp(-5 * dt));
    sp *= 1 - Math.min(Math.abs(diff) * 0.35 * dt, 0.5);
    S.vx = Math.sin(nAng) * sp; S.vz = Math.cos(nAng) * sp;
    if (Math.abs(ax) < 0.1 && sp > 0.5) S.heading += angDiff(nAng, S.heading) * (1 - Math.exp(-3 * dt));
    S.pos.x = clamp(S.pos.x + S.vx * dt, -BH, BH); S.pos.z = clamp(S.pos.z + S.vz * dt, -95, Z0 - 20);
    const y = skimH(S.pos.x, S.pos.z);
    rig.position.set(S.pos.x, y + 0.03, S.pos.z);
    // prancha deitada na superfície e inclinada na curva
    vUp.set(-gx, 1, -gz).normalize();
    vF.set(Math.sin(S.heading), 0, Math.cos(S.heading)); vF.addScaledVector(vUp, -vF.dot(vUp)).normalize();
    vR.crossVectors(vUp, vF); tmpM.makeBasis(vR, vUp, vF); tmpQ.setFromRotationMatrix(tmpM);
    tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), -ax * 0.4 * clamp(sp / 7, 0.2, 1)));
    rig.quaternion.slerp(tmpQ, 1 - Math.exp(-12 * dt));
    if (r) { r.pts += sp * dt * 3; r.top = Math.max(r.top, sp); }
    const fx = Math.sin(S.heading), fz = Math.cos(S.heading);
    // borrifo: a lâmina d'água espirra, a areia molhada solta grão
    if (sp > 2.5 && Math.random() < dt * (film ? 18 : 8) * (0.4 + Math.abs(ax))) emit(S.pos.x - fx * 0.6, y + 0.05, S.pos.z - fz * 0.6, -Math.cos(S.heading) * ax * 2.5, 0.8 + sp * 0.08, Math.sin(S.heading) * ax * 2.5, film ? 3 : 1, 0.5);
    // manobra de chão: curva forte com velocidade
    if (Math.abs(ax) > 0.45) { if (!k.turnOn) { k.turnOn = true; k.turn = 0; k.sp0 = sp; } }
    else if (k.turnOn) {
      k.turnOn = false;
      if (k.turn > 1.1 && k.sp0 > 4 && r) {
        const n = r.moves['Power slide'] = (r.moves['Power slide'] || 0) + 1;
        award(r, 'Power slide', Math.round(160 * clamp(k.sp0 / 8, 0.6, 1.4) * Math.pow(0.6, n - 1)));
        emit(S.pos.x, y + 0.1, S.pos.z, -fx * 2, 2, -fz * 2, 16, 1);
      }
    }
    // ollie
    if (jump && sp > 1.5) { k.air = true; k.vy = 3.4 + sp * 0.12; k.y = y + 0.03; k.spin = 0; splashSound(0.25); emit(S.pos.x, y, S.pos.z, 0, 1.5, 0, 10, 0.7); }
    // wrap: entrou na onda da beira subindo a parede com velocidade → passa a surfar
    const dNow = waterH(S.pos.x, S.pos.z) - terrainH(S.pos.x, S.pos.z);
    if (!k.air && dNow > 0.4 && sp > 2.4) {
      // precisa ser uma onda de verdade: água acima do nível do mar parado (maré alta não conta) e você subindo a rampa
      const g = grad(S.pos.x, S.pos.z), climb = S.vx * g.gx + S.vz * g.gz;
      const elev = waterH(S.pos.x, S.pos.z) - Math.max(LEVEL * (1 - smooth(40, 120, S.pos.z)), terrainH(S.pos.x, S.pos.z));
      if (elev > 0.3 && climb > 0.25) {
        S.mode = 'ride'; S.carveT = 0; S.lostT = 0; S.tubeT = 0; S.turn = null; S.pumpPh = 0; S.floatT = 0; S.proneRide = false; S.v = S.v || new V3(); surfEnter(); S.av = 0; S.foamT = 0; S.suckT = 0; S.hitT = 0; S.slipT = 0; S.autoCr = 0;
        S.popQ0 = hero.quaternion.clone(); S.popP0 = hero.position.clone();
        if (!S.ride) S.ride = newRide();
        S.ride.time = Math.max(S.ride.time, 0.6); S.ride.skim = false;
        award(S.ride, 'Wrap na onda', 300, 'do skim para o surfe'); chDone('wrap');
        return;
      }
    }
    // fim
    if (sp < 0.7) k.slowT += dt; else k.slowT = 0;
    if (act) { endSkim('skim'); return; }
    if (k.slowT > 0.3) { endSkim('skim'); if (!film && wet < 0.3) pop('Travou', 'a prancha parou na areia seca'); return; }
    // antes: passou de 0,7 m de água e você deitava na hora, mesmo correndo. Agora continua em pé enquanto a prancha
    // plana; quando ela para e afunda, você desce em pé se der pé, e só deita para remar onde não dá pé
    if (dNow > 0.55 && sp < 2.0) {
      if (dNow < 1.25) { endSkim('skim'); pop('Afundou', 'a prancha parou na água · ande para o fundo para remar'); }
      else { endRide('lost'); S.speed = Math.min(sp * 0.5, 2); S.wx = S.wz = 0; enterPaddle(false); }
      return;
    }
    // pose: agachado de lado, braços abertos para equilibrar
    const crouch = Math.min(1.2, 0.42 + Math.abs(ax) * 0.3 + 0.5 * (S.crouch || 0));
    tgt.hpLx = -crouch * 0.85; tgt.knL = crouch * 1.55; tgt.hpRx = -crouch * 0.85; tgt.knR = crouch * 1.55;
    tgt.hpLz = 0.32; tgt.hpRz = -0.32; tgt.spX = 0.2 + crouch * 0.25; tgt.spY = -ax * 0.35;
    tgt.hdY = 0.95; tgt.hdX = -0.1; tgt.shLz = 1.2 + ax * 0.3; tgt.shRz = -1.1 + ax * 0.3; tgt.elL = -0.3; tgt.elR = -0.4;
    standHips(tgt);
    if (!k.air) {
      setHint('<b>A/D</b> curva · <b>ESPAÇO</b> ollie (gire no ar) · entre na onda da beira para surfar · <b>E</b> desce');
      setMode(film ? 'Skim' : 'Skim na areia', 'ride');
    }
  } else {
    // no ar
    S.pos.x = clamp(S.pos.x + S.vx * dt, -BH, BH); S.pos.z = clamp(S.pos.z + S.vz * dt, -95, Z0 - 20);
    k.vy -= 19 * dt; k.y += k.vy * dt; k.spin += -ax * 8 * dt;
    if (r) r.pts += dt * 20;
    rig.position.set(S.pos.x, k.y, S.pos.z);
    const yaw = S.heading + k.spin;
    vF.set(Math.sin(yaw), 0, Math.cos(yaw)); vUp.set(0, 1, 0); vR.crossVectors(vUp, vF);
    tmpM.makeBasis(vR, vUp, vF); tmpQ.setFromRotationMatrix(tmpM);
    rig.quaternion.slerp(tmpQ, 1 - Math.exp(-16 * dt));
    tgt.hpLx = -1.1; tgt.knL = 1.8; tgt.hpRx = -1.1; tgt.knR = 1.8; tgt.hpLz = 0.3; tgt.hpRz = -0.3;
    tgt.spX = 0.45; tgt.shLz = 1.4; tgt.shRz = -1.4; tgt.hdY = 0.85; standHips(tgt);
    const gy = skimH(S.pos.x, S.pos.z) + 0.03;
    if (k.y <= gy && k.vy < 0) {
      const rem = angDiff(k.spin, 0), half = Math.round(Math.abs(k.spin) / Math.PI), deg = half * 180;
      const tolL = 0.7 + 0.2 * (S.crouch || 0);                // aterrissar agachado perdoa mais
      const clean = Math.abs(rem) < tolL, reverse = Math.abs(Math.abs(rem) - Math.PI) < tolL;
      if (clean || reverse) {
        // a prancha segue para onde ia; num giro de 180° o skim é simétrico e você só troca a base
        const vsp = Math.hypot(S.vx, S.vz) * 0.9, vA = Math.atan2(S.vx, S.vz);
        S.vx = Math.sin(vA) * vsp; S.vz = Math.cos(vA) * vsp;
        S.heading = vA; k.air = false; rig.position.y = gy;
        if (S.ride) award(S.ride, deg ? 'Giro ' + deg + '°' : 'Ollie', deg ? 220 + deg * 1.6 : 120);
        emit(S.pos.x, gy, S.pos.z, 0, 1.6, 0, 18, 0.9); splashSound(0.4);
      } else { skimFall('aterrissou de lado no skim'); return; }
    }
    setHint('<b>A/D</b> girar no ar · aterrisse alinhado');
    setMode('No ar', 'ride');
  }
}
function respawn() {
  if (S.ride) endRide('wipe');
  RD.on = false; S.rec = null; S.duck = null;
  S.pos.set(0, 0, -22); S.facing = 0; S.hasBoard = false; S.y = terrainH(0, -22); camYaw = 0;
  enterWalk(); boardToSand(BOARD_HOME.x, BOARD_HOME.z, 0.6);
}

/* ---------- Pose do personagem ---------- */
const POSE = { hipsY: 0.95, spX: 0, spY: 0, spZ: 0, hdX: 0, hdY: 0, shLx: 0, shLz: 0.08, elL: -0.15, shRx: 0, shRz: -0.08, elR: -0.15, hpLx: 0, hpLz: 0, knL: 0.05, hpRx: 0, hpRz: 0, knR: 0.05, qX: 0, qY: 0, qZ: 0, hdZ: 0, shLy: 0, shRy: 0, ik: 0, fLx: 0, fLy: 0.09, fLz: 0.3, fRx: 0, fRy: 0.09, fRz: -0.5, jL: 0.4, jR: 0.1, raX: 0, raZ: 0.05, raR: 0, raY: 0, pe: 1 };
// qX qY qZ: giro da bacia · ik: pés presos na prancha (fL frente, fR trás, no espaço da prancha) · jL jR: para onde os joelhos apontam
// raX raZ raR raY: posição e giro do corpo inteiro na prancha · pe: pé chapado (1) ou ponta esticada (0)
const cur = Object.assign({}, POSE);
function legLen(hx, kn, hz) { return (0.44 * Math.cos(hx) + 0.47 * Math.cos(hx + kn)) * Math.cos(hz) + 0.04; }
function applyPose(tgt, k) {
  for (const key in tgt) cur[key] = lerp(cur[key], tgt[key], k);
  // define a rotação inteira de cada junta (o ragdoll deixa giros em y/z que não podem sobrar)
  J.hips.position.set(0, cur.hipsY, 0); J.hips.rotation.set(cur.qX, cur.qY, cur.qZ, 'YXZ');
  J.spine.rotation.set(cur.spX, cur.spY, cur.spZ);
  J.head.rotation.set(cur.hdX, cur.hdY, cur.hdZ, 'YXZ');
  J.shL.rotation.set(cur.shLx, cur.shLy, cur.shLz); J.elL.rotation.set(cur.elL, 0, 0);
  J.shR.rotation.set(cur.shRx, cur.shRy, cur.shRz); J.elR.rotation.set(cur.elR, 0, 0);
  J.hipL.rotation.set(cur.hpLx, 0, cur.hpLz); J.knL.rotation.set(cur.knL, 0, 0);
  J.hipR.rotation.set(cur.hpRx, 0, cur.hpRz); J.knR.rotation.set(cur.knR, 0, 0);
  hero.userData.ch.pe = clamp(cur.pe, 0, 1);
  if (cur.ik > 0.01 && hero.parent === rig) { pernaIK('L', cur.fLx, cur.fLy, cur.fLz, cur.jL, cur.ik); pernaIK('R', cur.fRx, cur.fRy, cur.fRz, cur.jR, cur.ik); }
}
/* Pé preso na prancha: dado o lugar do tornozelo (no espaço da prancha), acha o giro do quadril e do joelho. O joelho
   aponta para onde 'aponta' manda (0 = para a borda, 1 = para o bico). */
const _k1 = new V3(), _k2 = new V3(), _k3 = new V3(), _k4 = new V3(), _kq = new THREE.Quaternion(), _kh = new THREE.Quaternion(), _km = new THREE.Matrix4(), _kn = new THREE.Matrix4(), _kr = new THREE.Quaternion();
const COXA = 0.44, CANELA = 0.395;
function pernaIK(k, x, y, z, aponta, peso) {
  const s = k === 'L' ? 1 : -1, hq = _kh.copy(J.hips.quaternion), hp = J['hip' + k], kn = J['kn' + k];
  _k1.set(x, y, z).sub(hero.position).applyQuaternion(_kq.copy(hero.quaternion).invert());         // alvo no espaço do corpo
  _k2.set(0.095 * s, -0.03, 0).applyQuaternion(hq).add(J.hips.position);
  const d = _k1.sub(_k2), D = clamp(d.length(), 0.22, COXA + CANELA - 0.012), kap = Math.PI - Math.acos(clamp((COXA * COXA + CANELA * CANELA - D * D) / (2 * COXA * CANELA), -1, 1));
  _k2.set(0, -COXA - CANELA * Math.cos(kap), -CANELA * Math.sin(kap)).normalize();                   // tornozelo visto da coxa
  const f1 = d.normalize(), f3 = _k3.set(aponta, 0.15, 1 - Math.abs(aponta) * 0.6);                   // joelho: frente do corpo, um pouco para o bico
  f3.addScaledVector(f1, -f3.dot(f1)).normalize(); const f2 = _k4.crossVectors(f3, f1);
  _km.makeBasis(f1, f2, f3); const e3 = new V3().crossVectors(_k2, _kex); _kn.makeBasis(_k2, _kex, e3).transpose(); _km.multiply(_kn);
  _kr.setFromRotationMatrix(_km); _kr.premultiply(hq.invert());
  hp.quaternion.slerp(_kr, peso); kn.quaternion.slerp(_kq.setFromAxisAngle(_kex, kap), peso);
}
const _kex = new V3(1, 0, 0);
/* Postura de surfe. A prancha manda nos pés; o resto do corpo responde à curva, à altura na onda e ao tubo.
   vira: -1 (para o lado do peito) a 1 (para o lado das costas) · baixo: quanto agachou · tubo · bico (long) */
function posturaSurf(t, o) {
  const v = clamp(o.vira, -1.2, 1.2), av = Math.abs(v), c = clamp(o.baixo, 0, 1.25), f = FORMAS[board.userData.tipo] || FORMAS.short, n = o.bico || 0;
  const zF = lerp(f.L * 0.13, f.L * 0.36, n), zT = lerp(-f.L * 0.27, f.L * 0.24, n), alt = z => perfilPrancha(f, z / f.L + 0.5)[0] + 0.045 + 0.082;
  t.ik = 1; t.fLz = zF; t.fRz = zT; t.fLy = alt(zF); t.fRy = alt(zT); t.fLx = 0.02; t.fRx = 0.03; t.jL = 0.55; t.jR = lerp(0.12, 0.45, c * 0.5);
  t.hipsY = lerp(0.80, 0.40, Math.min(c, 1)) - 0.05 * n * 0;
  t.raZ = (zF + zT) / 2 + 0.06 + (o.peso || 0) * 0.14; t.raX = -0.02 - v * 0.05;
  t.qY = 0.42 + v * 0.18; t.qX = 0.16 + 0.36 * c; t.qZ = -0.05;
  t.spX = 0.18 + 0.38 * c - 0.18 * Math.max(0, v); t.spY = 0.34 + v * 0.62; t.spZ = -0.06 + 0.10 * av;
  t.hdY = 0.62 + v * 0.12; t.hdX = -0.20 - 0.46 * c; t.hdZ = 0;
  // braço da frente mostra o caminho, o de trás equilibra; na curva o de dentro desce para a água e o de fora sobe
  t.shLz = 0.86 + 0.22 * c + 0.40 * Math.max(0, -v) - 0.30 * Math.max(0, v); t.shLx = -0.80 - 0.15 * c + 0.3 * Math.max(0, v); t.elL = -0.42 - 0.30 * c;
  t.shRz = -1.12 - 0.15 * c - 0.35 * Math.max(0, v) + 0.45 * Math.max(0, -v); t.shRx = 0.30 - 0.85 * Math.max(0, -v); t.elR = -0.70 - 0.35 * c;
  if (o.tubo > 0.01) { const k = o.tubo; t.shRz = lerp(t.shRz, -0.62, k); t.shRx = lerp(t.shRx, 0.55, k); t.elR = lerp(t.elR, -0.25, k); t.shLx = lerp(t.shLx, -0.95, k); t.shLz = lerp(t.shLz, 0.55, k); t.elL = lerp(t.elL, -0.6, k); t.spX = lerp(t.spX, 0.62, k); t.hdX = lerp(t.hdX, -0.7, k); }   // mão de trás riscando a parede
  if (n > 0.01) { t.shLz = lerp(t.shLz, 1.25, n); t.shRz = lerp(t.shRz, -1.35, n); t.shLx = lerp(t.shLx, 0.25, n); t.shRx = lerp(t.shRx, 0.35, n); t.elL = lerp(t.elL, -0.2, n); t.elR = lerp(t.elR, -0.25, n); t.spX = lerp(t.spX, -0.16, n); t.hipsY = lerp(t.hipsY, 0.84, n); t.qX = lerp(t.qX, -0.05, n); }
  t.raR = o.rola || 0; t.pe = 1; return t;
}
const Q_RY = new THREE.Quaternion();
function corpoNaPrancha() {   // põe o corpo em pé na prancha, inclinado como a pose pede
  hero.quaternion.setFromAxisAngle(_k1.set(0, 0, 1), cur.raR).multiply(Q_STANCE);
  hero.position.set(cur.raX + Math.sin(cur.raR) * -0.0, 0, cur.raZ);
}
// quanto o corpo desinclina em direção à vertical do mundo quando a prancha está deitada na parede
function rolaCorpo() { _k1.set(0, 1, 0).applyQuaternion(_kq.copy(rig.quaternion).invert()); return -Math.atan2(_k1.x, Math.max(_k1.y, 0.15)); }
function standHips(t) { t.hipsY = Math.max(legLen(t.hpLx, t.knL, t.hpLz), legLen(t.hpRx, t.knR, t.hpRz)) + 0.03; }

/* ---------- Loop ---------- */
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion();
const vUp = new V3(), vF = new V3(), vR = new V3();
function orientRig(x, z, yaw, bank, k, levelBlend = 0, pitch = 0, gMax = 1.1) {
  const g = surfN(x, z, _n1), m = Math.hypot(g.gx, g.gz), q = m > gMax ? gMax / m : 1;
  vUp.set(-g.gx * q, 1, -g.gz * q).normalize();
  if (levelBlend) vUp.lerp(new V3(0, 1, 0), levelBlend).normalize();
  vF.set(Math.sin(yaw), 0, Math.cos(yaw)); vF.addScaledVector(vUp, -vF.dot(vUp)).normalize();
  vR.crossVectors(vUp, vF);
  tmpM.makeBasis(vR, vUp, vF); tmpQ.setFromRotationMatrix(tmpM);
  const bq = new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), bank);
  tmpQ.multiply(bq);
  if (pitch) tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), pitch));   // + = bico para baixo
  rig.quaternion.slerp(tmpQ, k);
  return g;
}

let started = false;
let last = performance.now();
function frame(now) {
  if (pausado) return;
  const real = Math.min((now - last) / 1000, 1), k = TUT.on ? aulaRitmo(real) : 1;
  const dt = Math.min(real, 0.05) * k; ajustaRes(now - last); last = now;
  if (k < 0.999) { NET.clockOff -= real * 1000 * (1 - k); TUT.relogio = true; }   // câmera lenta: o mar anda no mesmo passo
  runFrame(dt);
  requestAnimationFrame(frame);
}
function runFrame(dt) {
  if (!(dt > 1e-4)) dt = 1e-4;   // dois quadros com o mesmo horário davam dt = 0 e a curva dividia por zero (velocidade NaN)
  clock += dt;
  if (REPLAY.on) T = replayT(); else if (!window.__mareFreeze) T = seaTime(); updateEnv(); updateWaves(); updateLevel(dt); updateWet(dt); swashFx(dt);
  waterU.uLevel.value = LEVEL; waterU.uEnv.value.set(ENV.wind, ENV.chop, ENV.cloud, ENV.rain); waterU.uEnv2.value.set(ENV.sea, ENV.storm, 0, 0);
  applyWeather(); updateRain(dt);
  water.material.uniforms.uTime.value = T; farWater.material.uniforms.uTime.value = T;
  if (REPLAY.on) replayStep(dt); else if (started) { step(dt); if (TUT.on) aulaPasso(dt); } else idleCam(dt);
  recUpdate(dt);
  lipSpray(dt);
  updateSpray(dt);
  for (const g of gulls) {
    const u = g.userData; const a = clock * u.sp + u.ph;
    g.position.set(u.cx + Math.cos(a) * u.r, u.y + Math.sin(a * 2.3) * 1.5, u.cz + Math.sin(a) * u.r);
    g.rotation.set(0, -a, Math.sin(a) * 0.2);
    const f = Math.sin(clock * 7 + u.ph) * 0.5; const pl = smooth(-0.2, 0.5, Math.sin(clock * 0.5 + u.ph * 3)), k = lerp(0.12, f, pl); u.wl.rotation.z = k; u.wr.rotation.z = -k; const e = lerp(-0.2, Math.sin(clock * 7 + u.ph - 0.9) * 0.45 - 0.12, pl); u.wl.userData.e.rotation.z = e; u.wr.userData.e.rotation.z = -e;
  }
  palmaU.uTime.value = clock; palmaU.uVento.value = clamp(ENV.kmh / 25, 0, 1.4) * (ENV.wind >= 0 ? 1 : -1); skyU.uNuvC.value.y = T * 0.00035; skyU.uNuvC.value.z = T * 0.00012;
  updateAudio(dt);
  updateMist(dt);
  updateNet(dt);
  oddUpdate(dt);
  shakeT = Math.max(0, shakeT - dt * 1.4);
  for (const ch of CHARS) if (ch.root.parent && ch.root.visible) charFix(ch);
  cordaUpdate(dt); rastroUpdate(dt);
  if (window.__mareCam) { const c = window.__mareCam; camera.position.set(c.p[0], c.p[1], c.p[2]); camera.lookAt(c.t[0], c.t[1], c.t[2]); }
  renderFrame(dt);
}

function idleCam(dt) {
  const a = clock * 0.04;
  camera.position.set(Math.sin(a) * 14, 4.5 + Math.sin(clock * 0.2) * 0.5, -30 + Math.cos(a) * 4);
  camera.lookAt(0, 1.2, 40);
  placeSun(new V3(0, 0, -20));
  idlePoseHero(dt);
}
function idlePoseHero(dt) {
  hero.position.set(S.pos.x, terrainH(S.pos.x, S.pos.z), S.pos.z); hero.rotation.y = S.facing;
  const t = Object.assign({}, POSE); t.spX = Math.sin(clock * 1.5) * 0.02; applyPose(t, 0.2);
  marker.visible = true; marker.position.set(board.position.x, board.position.y + 1.1 + Math.sin(clock * 3) * 0.15, board.position.z); marker.rotation.y = clock;
}
function placeSun(c) {
  const d = skyU.uSunDir.value;
  sun.position.set(c.x + d.x * 120, c.y + Math.max(d.y, 0.25) * 120, c.z + d.z * 120);
  sun.target.position.copy(c);
}

function step(dt) {
  if (take('KeyT')) applyPreset(presetKey === 'dusk' ? 'noon' : 'dusk');
  if (take('KeyM')) toggleMute();
  if (take('KeyH')) $('help').hidden = !$('help').hidden;
  if (take('KeyR')) respawn();
  if (take('KeyO')) openSettings();
  if (take('KeyP') && !$('bMp').hidden) mpOpen();
  if (take('KeyB')) boardOpen();
  if (take('KeyF')) goFullscreen(!document.fullscreenElement);
  if (take('Escape')) { openSettings(false); mpOpen(false); boardOpen(false); menuOpen(false); modsOpen(false); }
  if (take('Enter') || take('NumpadEnter')) chatOpen();
  if (take('F8')) modsOpen();
  if (take('KeyG')) goPeak();
  if (take('KeyL')) aulaAbre(!TUT.on);
  if (take('KeyN') && TUT.on) aulaPula();
  if (take('KeyQ')) { if (REC.ready) replayStart(); else pop('Ainda não tem replay', 'pegue uma onda primeiro'); }
  voiceTalk(!!keys.KeyV);
  if (S.mode !== 'ride') S.tubeCam = lerp(S.tubeCam || 0, 0, 1 - Math.exp(-3 * dt));
  if (lastCrash > 0.6) shakeT = Math.max(shakeT, clamp(lastCrash - 0.6, 0, 1) * 0.3);
  const ax = axisX(), ay = axisY();
  const jump = take('Space'), act = take('KeyE');
  S.crouch = lerp(S.crouch || 0, crouchKey() ? 1 : 0, 1 - Math.exp(-12 * dt));
  const cr = S.crouch;
  let focus = new V3();
  const tgt = Object.assign({}, POSE);
  let poseK = 1 - Math.exp(-12 * dt);
  marker.visible = false;

  if (S.mode === 'walk') {
    const fx = Math.sin(camYaw), fz = Math.cos(camYaw), rx = -Math.cos(camYaw), rz = Math.sin(camYaw);
    let mx = fx * ay + rx * ax, mz = fz * ay + rz * ax; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
    const ground = terrainH(S.pos.x, S.pos.z); const wh = waterH(S.pos.x, S.pos.z); const depth = wh - ground;
    let spd = (keys.ShiftLeft || keys.ShiftRight) ? 7.8 : 4.3;
    if (depth > 0.15) spd *= clamp(1 - depth * 0.55, 0.35, 1);
    if (S.hasBoard) spd *= 0.85;
    spd *= 1 - 0.55 * cr;                                     // agachado anda devagar
    spd *= MODS.speed;
    const k = 1 - Math.exp(-10 * dt);
    S.vx = lerp(S.vx, mx * spd, k); S.vz = lerp(S.vz, mz * spd, k);
    let nx = clamp(S.pos.x + S.vx * dt, -BH, BH), nz = clamp(S.pos.z + S.vz * dt, -95, Z0 - 20);
    const nd = waterH(nx, nz) - terrainH(nx, nz);
    if (!S.hasBoard && !MODS.waterWalk && nd > 1.15 && nz > S.pos.z) { nz = S.pos.z; nx = S.pos.x; }
    S.pos.x = nx; S.pos.z = nz;
    const sp = Math.hypot(S.vx, S.vz);
    if (sp > 0.3) S.facing += angDiff(Math.atan2(S.vx, S.vz), S.facing) * (1 - Math.exp(-10 * dt));
    const g2 = MODS.waterWalk ? Math.max(terrainH(S.pos.x, S.pos.z), waterH(S.pos.x, S.pos.z)) : terrainH(S.pos.x, S.pos.z);
    // skim: com a prancha, correndo na areia molhada, ESPAÇO joga a prancha na lâmina d'água e você sobe nela
    const wetHere = depth > 0.004 ? 1 : sandWet(S.pos.x, S.pos.z);
    let skimGo = false;
    if (jump && S.grounded && S.hasBoard && depth < 0.35 && S.pos.z < SHORE + 8) {
      if (wetHere > 0.25) skimGo = true;                      // parado também vale (empurrão menor); correndo dá mais impulso
      else pop('Areia seca', 'o skim só desliza na areia molhada, perto da água');
    }
    if (jump && S.grounded && !skimGo) { S.vy = 5.2; S.grounded = false; }
    S.vy -= 16 * (MODS.lowGrav ? 0.3 : 1) * dt; S.y += S.vy * dt;
    if (S.y <= g2) { S.y = g2; S.vy = 0; S.grounded = true; }
    hero.position.set(S.pos.x, S.y, S.pos.z); hero.rotation.set(0, S.facing, 0);
    if (depth > 0.15 && sp > 1 && Math.random() < dt * 20 * Math.min(depth, 1)) emit(S.pos.x, wh, S.pos.z, S.vx * 0.3, 1.2, S.vz * 0.3, 2, 0.6);

    // pose: andar e correr. Passo com calcanhar, balanço dos braços ao contrário das pernas, tronco que torce e quica
    S.phase += dt * (sp > 0.3 ? 2.6 + sp * 1.18 : 0);
    const a = clamp(sp / 4.3, 0, 1), cor = smooth(4.6, 7, sp), ph = S.phase, amp = a * (0.52 + 0.30 * cor);
    const perna = f => { const sn = Math.sin(f), vai = Math.max(0, Math.cos(f)); return [-sn * amp - 0.10 * a - 0.16 * cor * a, 0.06 + a * (0.12 + vai * (0.85 + 0.75 * cor) + 0.18 * Math.max(0, sn))]; };   // vai = perna no ar indo para a frente
    const pL = perna(ph), pR = perna(ph + Math.PI);
    tgt.hpLx = pL[0]; tgt.knL = pL[1]; tgt.hpRx = pR[0]; tgt.knR = pR[1]; tgt.hpLz = 0.03; tgt.hpRz = -0.03;
    tgt.shLx = Math.sin(ph) * (0.42 + 0.35 * cor) * a; tgt.shRx = -Math.sin(ph) * (0.42 + 0.35 * cor) * a; tgt.elL = -0.22 - (0.25 + 1.0 * cor) * a; tgt.elR = tgt.elL; tgt.shLz = 0.12; tgt.shRz = -0.12;
    tgt.qY = -Math.sin(ph) * 0.12 * a; tgt.spY = Math.sin(ph) * 0.24 * a; tgt.hdY = -tgt.spY * 0.6; tgt.spX = 0.04 + 0.05 * a + 0.16 * cor; tgt.qZ = Math.cos(ph) * 0.035 * a; tgt.pe = 1 - 0.45 * a;
    if (sp < 0.3) { const b = Math.sin(clock * 1.7); tgt.spX = 0.02 + 0.02 * b; tgt.shLz = 0.10 + 0.012 * b; tgt.shRz = -tgt.shLz; tgt.hdY = Math.sin(clock * 0.43) * 0.25; tgt.hpLz = 0.05; tgt.hpRz = -0.05; tgt.qZ = 0.03; }
    if (!S.grounded) { tgt.hpLx = -0.7; tgt.knL = 1.1; tgt.hpRx = -0.2; tgt.knR = 0.5; tgt.shLz = 0.6; tgt.shRz = -0.6; }
    if (S.hasBoard) { tgt.shRx = -0.15; tgt.shRz = -0.32; tgt.elR = -1.1; }
    if (cr > 0.01 && S.grounded) {                           // agachado: dobra quadril e joelho, tronco para a frente
      tgt.hpLx -= 0.95 * cr; tgt.hpRx -= 0.95 * cr; tgt.knL += 1.55 * cr; tgt.knR += 1.55 * cr;
      tgt.spX += 0.6 * cr; tgt.hdX = -0.4 * cr; tgt.elL -= 0.4 * cr; tgt.elR -= 0.4 * cr;
    }
    standHips(tgt);
    if (S.grounded) tgt.hipsY -= Math.abs(Math.sin(ph)) * 0.04 * a; else tgt.hipsY = 0.95;
    poseK = 1 - Math.exp(-18 * dt);

    // prancha
    if (!S.hasBoard) {
      const d = Math.hypot(board.position.x - S.pos.x, board.position.z - S.pos.z);
      marker.visible = true; marker.position.set(board.position.x, board.position.y + 1.1 + Math.sin(clock * 3) * 0.15, board.position.z); marker.rotation.y = clock;
      if (d < 2.4) { setHint('<b>E</b> pegar a prancha'); if (act) { S.hasBoard = true; enterWalk(); pop('Prancha na mão'); } }
      else setHint(depth > 0.6 ? 'Sem prancha não dá pra passar da arrebentação. Volte e pegue a prancha.' : 'Sua prancha está na areia, marcada pela seta amarela');
    } else {
      setHint(wetHere > 0.25 && depth < 0.35 ? 'Areia molhada: corra (<b>Shift</b>) e aperte <b>ESPAÇO</b> para o skim · ou entre no mar para remar'
        : depth > 0.1 ? 'Continue entrando no mar para começar a remar' : 'Leve a prancha até o mar · <b>E</b> larga na areia');
      if (act && depth < 0.1) { S.hasBoard = false; boardToSand(S.pos.x + Math.cos(S.facing) * 1.2, S.pos.z - Math.sin(S.facing) * 1.2, S.facing); enterWalk(); }
      // só deita na prancha quando VOCÊ entra no mar (andando para o fundo) ou onde não dá mais pé. Antes bastava a água
      // passar de 0,8 m: a espuma e a língua d'água subindo a areia te deitavam e levantavam sozinho a cada onda
      if (!MODS.waterWalk && (depth > 1.3 || (depth > 0.8 && ay > 0.3 && S.vz > 0.4))) enterPaddle(true);
    }
    setMode(depth > 0.15 ? 'Na água' : 'Na areia', '');
    if (LEVEL - TIDE < -0.2 && S.pos.z > -5) hud.wave.textContent = 'A água está recuando: vem série forte';
    else hud.wave.textContent = '';
    focus.set(S.pos.x, S.y + 1.35 - 0.45 * cr, S.pos.z);
    camFollow(dt, focus, null, 7.5);
    if (skimGo) startSkim();
  }
  else if (S.mode === 'skim') {
    stepSkim(dt, ax, ay, jump, act, tgt);
    focus.set(rig.position.x, rig.position.y + 1.25, rig.position.z);
    camFollow(dt, focus, Math.atan2(S.vx, S.vz), 7.5);
    poseK = 1 - Math.exp(-12 * dt);
  }
  else if (S.mode === 'paddle') {
    /* Duck dive (furar a onda): ESPAÇO remando para o fundo empurra o bico para baixo e a prancha mergulha
       (mais fundo quanto mais rápido você remava). Segurando ESPAÇO você fica embaixo até ~1,8 s de fôlego;
       soltando, sobe com o bico para cima. Embaixo d'água a turbulência da espuma e do lábio passa por cima:
       o empurrão da onda cai 85% e o lábio não te derruba. */
    S.duckCool = Math.max(0, (S.duckCool || 0) - dt);
    const d = S.duck;
    let dd = 0, prot = 0, pitch = 0;
    if (d) {
      d.t += dt;
      if (!d.rel && d.t > 0.45 && (!keys.Space || d.t > d.max)) d.rel = d.t;      // soltou o espaço ou acabou o fôlego
      const up = d.rel ? smooth(d.rel, d.rel + 0.45, d.t) : 0;
      dd = d.D * smooth(0, 0.35, d.t) * (1 - up);
      prot = smooth(0.25, 0.65, dd);
      pitch = 0.65 * smooth(0, 0.12, d.t) * (1 - smooth(0.3, 0.55, d.t)) - 1.8 * up * (1 - up);
    }
    S.heading += -ax * 1.9 * dt * (d ? 0.35 : 1);
    const BD = curBoard();
    if (!d) { if (ay > 0) S.speed += 3.2 * BD.paddle * MODS.speed * ay * dt; else if (ay < 0) S.speed += 2.5 * ay * dt; }
    S.speed -= S.speed * (d ? 0.3 : 0.75) * dt; S.speed = clamp(S.speed, -1, 5.4 * BD.paddle * MODS.speed);
    const g = grad(S.pos.x, S.pos.z, 1.7); const fo = waveAt(S.pos.x, S.pos.z).foam;
    if (g.gz > 0.15 && Math.cos(S.heading) < 0 && S.speed > 3.9 * BD.paddle) S.speed = lerp(S.speed, 3.9 * BD.paddle, 1 - Math.exp(-3 * dt));   // a água sobe a parede contra você: a remada rende menos
    const shield = 1 - 0.85 * prot;
    const wpR = wavePos(S.pos.x, S.pos.z, g.h), ks = lerp(7.5, 6, smooth(0.25, 0.8, Math.hypot(g.gx, g.gz))) * lerp(1, 0.15 + smooth(0.28, 0.6, wpR.f), smooth(0.8, 2, wpR.A) * (wpR.ph < 1 ? 1 : 0));   // no pé a água te puxa parede acima; do meio para cima você desce
    S.wx += -g.gx * ks * dt * shield; S.wz += (-g.gz * ks - fo * 8) * dt * shield;
    /* A onda dá carona: remando para a praia com a parede chegando, ela te apanha e você ganha a velocidade dela, no
       meio da parede. Quem rema fraco ou de lado pega pouca carona. */
    let carona = 0;
    if (!d && wpR.w && wpR.front > -0.35 * wpR.L && wpR.A > 0.45) {
      const praia = smooth(0.15, 0.75, -Math.cos(S.heading)), rem = ay > 0 ? 1 : 0.35, forca = smooth(0.6, 2.2, S.speed), cabe = wpR.ph < 0.95 && fo < 0.5 ? 1 : 0;
      // na frente da parede, a água do cavado corre para a onda e te puxa para ela: dá tempo de entrar antes de quebrar
      if (wpR.front > 0.4 * wpR.L && wpR.front < 17 && wpR.a < 0.1) {
        const falta = clamp((wpR.front - 0.38 * wpR.L) / Math.max(-wpR.a - 0.25, 0.4), 0, C * 1.12), vz = Math.cos(S.heading) * S.speed + S.wz;
        if (C + vz < falta) S.wz += Math.min(falta - (C + vz), 13 * dt) * praia * (ay > 0 ? 1 : 0.6) * smooth(17, 11, wpR.front);
      }
      carona = praia * rem * (0.35 + 0.65 * forca) * cabe * smooth(0.05, 0.2, wpR.f) * smooth(0.12, 0.3, Math.max(g.gz, wpR.f * 0.35));
      if (carona > 0.02) {
        const alvo = 0.62, vz = Math.cos(S.heading) * S.speed + S.wz, quer = -C * (1 + clamp((wpR.f - alvo) * 1.5, -0.45, 0.55) * Math.min(1, wpR.A / 1.5));
        const ac = (16 + 6 * Math.sqrt(wpR.A)) * BD.paddle * carona * (1 + 1.6 * smooth(0.3, 1.2, g.gz)) * dt; S.wz += clamp(quer - vz, -ac, ac);
      }
    }
    const dmp = Math.exp(-1.3 * dt * (1 - 0.8 * carona)); S.wx *= dmp; S.wz *= dmp;
    if (d && prot > 0.5) d.absorbed = Math.max(d.absorbed, fo + Math.max(0, g.gz));    // o que passou por cima
    const fx = Math.sin(S.heading), fz = Math.cos(S.heading);
    S.vx = fx * S.speed + S.wx; S.vz = fz * S.speed + S.wz;
    S.pos.x = clamp(S.pos.x + S.vx * dt, -BH, BH); S.pos.z = clamp(S.pos.z + S.vz * dt, -95, Z0 - 20);
    const h = waterH(S.pos.x, S.pos.z); const depth = h - terrainH(S.pos.x, S.pos.z);
    // furando, você passa por dentro da onda na horizontal, não sobe a parede junto com a água
    const raso = LEVEL + 0.15, reto = d ? S.reto = lerp(S.reto || 0, prot, 1 - Math.exp(-9 * dt)) : S.reto = lerp(S.reto || 0, 0, 1 - Math.exp(-5 * dt));
    const yF = Math.max(h - dd - Math.max(0, h - raso) * 0.72 * reto, terrainH(S.pos.x, S.pos.z) + 0.35); S.fundoD = h - yF;
    rig.position.set(S.pos.x, yF + 0.04, S.pos.z);
    orientRig(S.pos.x, S.pos.z, S.heading, Math.sin(clock * 1.7) * 0.04, 1 - Math.exp(-8 * dt), Math.max(dd > 0.3 ? 0.6 : 0, 0.95 * reto), pitch);
    if (S.fundoD > 0.7) { if (Math.random() < dt * 40) spawn(5, S.pos.x + rs(0.4), yF + rs(0.2), S.pos.z + rs(0.7), 0, 0.5, 0, 0.008 + Math.random() * 0.03, 3, 0.75); const fw = fluxo(S.pos.x, yF + 0.8, S.pos.z, _fu); if (fluxo.ar > 0.12 && Math.random() < dt * 40 * fluxo.ar * sprayMul()) spawn(1, S.pos.x + rs(1.8), yF + 0.7 + rs(0.7), S.pos.z + rs(1.8), fw.x * 0.5, fw.y * 0.5, fw.z * 0.5, 0.5 + Math.random() * 0.9, 0.9, 0.4); }
    /* Remando: braçada de crawl. A mão entra na frente, puxa por baixo da água com o cotovelo alto (lento) e volta por
       cima (rápido); o tronco rola junto e o peito fica levantado. Parado, as mãos descansam na borda. */
    S.phase += dt * (ay > 0 ? 5.2 : ay < 0 ? -3.5 : 0.9);
    const rema = S.remaK = lerp(S.remaK || 0, ay !== 0 && !d ? 1 : 0, 1 - Math.exp(-5 * dt));
    const br = (fase, q) => { const u = ((fase % TAU) + TAU) % TAU / TAU, puxa = u < 0.62, w = puxa ? u / 0.62 : (u - 0.62) / 0.38; const ang = puxa ? lerp(-2.85, 0.15, w * w * (3 - 2 * w) * 0.6 + w * 0.4) : lerp(0.15, TAU - 2.85, w);
      return [ang, puxa ? 0.18 + 0.12 * Math.sin(w * Math.PI) : 0.25 + 0.55 * Math.sin(w * Math.PI), puxa ? -0.2 - 0.95 * Math.sin(w * Math.PI) : -0.25 - 1.1 * Math.sin(w * Math.PI)]; };
    const bL = br(S.phase), bR = br(S.phase + Math.PI), desc = [-0.35, 0.55, -2.1];
    tgt.hipsY = 0.95; tgt.pe = 0; tgt.hdX = -0.62; tgt.spX = -0.32;
    tgt.shLx = rema > 0.5 ? bL[0] : desc[0]; tgt.shRx = rema > 0.5 ? bR[0] : desc[0];
    tgt.shLz = lerp(desc[1], bL[1], rema); tgt.shRz = -lerp(desc[1], bR[1], rema); tgt.elL = lerp(desc[2], bL[2], rema); tgt.elR = lerp(desc[2], bR[2], rema);
    tgt.spY = Math.sin(S.phase + 0.6) * 0.22 * rema; tgt.hdY = -tgt.spY * 0.8; tgt.spZ = Math.sin(S.phase) * 0.05 * rema;
    tgt.hpLx = 0.06 + Math.sin(clock * 3) * 0.05; tgt.hpRx = 0.06 - Math.sin(clock * 3) * 0.05; tgt.knL = 0.28 + 0.12 * Math.sin(clock * 1.7); tgt.knR = 0.34 - 0.12 * Math.sin(clock * 1.7); tgt.hpLz = 0.05; tgt.hpRz = -0.05;
    poseK = S.rec ? 1 - Math.exp(-10 * dt) : 1;
    if (d) {   // braços esticados empurrando as bordas e um joelho na rabeta, como no duck dive de verdade
      const emp = d.rel ? 1 - smooth(d.rel, d.rel + 0.4, d.t) : 1;                 // empurra o bico, depois cola o corpo na prancha
      const cola = smooth(0.35, 0.8, d.t) * emp;
      tgt.shLx = lerp(-1.25, -1.9, cola); tgt.shRx = tgt.shLx; tgt.shLz = 0.34; tgt.shRz = -0.34; tgt.elL = lerp(-0.12, -1.3, cola); tgt.elR = tgt.elL; tgt.hdX = lerp(-0.15, 0.25, cola); tgt.spX = lerp(-0.42, -0.02, cola); tgt.spY = 0; tgt.hdY = 0;
      tgt.hpRx = lerp(-0.55, -0.1, cola); tgt.knR = lerp(1.5, 0.5, cola); tgt.hpLx = lerp(0.45, 0.1, d.t < 0.5 ? 0 : 1); tgt.knL = 0.08;
      poseK = 1 - Math.exp(-16 * dt);
      if (dd > 0.2 && Math.random() < dt * 30) { emitFoam(S.pos.x + rs(0.6), S.pos.z + rs(0.6), 0, 0, 1, 0.5, 1.2); }
      if (d.rel && d.t > d.rel + 0.5) {
        S.duck = null; S.duckCool = 0.3;
        if (d.absorbed > 0.6) { pop('Furou a onda!'); chCount('furou5'); S.speed = Math.max(S.speed, 2.4); }
        emit(S.pos.x + fx * 1.2, h + 0.1, S.pos.z + fz * 1.2, fx * 1.5, 2, fz * 1.5, 12, 0.8);
      }
    }
    if (ay > 0 && !d && Math.random() < dt * 14) emit(rig.position.x + fx * 0.3, h + 0.1, rig.position.z + fz * 0.3, -fx, 1.4, -fz, 2, 0.5);

    const toShore = -(S.vz) > 2.0;
    const onFace = g.gz > 0.22;
    // onda grande anda mais rápido que você: precisa de mais velocidade na remada para entrar (prancha maior ajuda)
    const tw0 = nearestWave(S.pos.x, S.pos.z);
    const Hn = tw0 ? colW(W.indexOf(tw0), S.pos.x).A : 0;
    const needV = C * 0.55 * Math.sqrt(BD.catchV / 2.6) + Math.max(0, Hn - 8) * 0.05;   // a onda só leva quem já anda quase na velocidade dela
    const fastEnough = Math.hypot(S.vx, S.vz) > needV;
    const wpP = wavePos(S.pos.x, S.pos.z, h), canCatch = !d && onFace && toShore && fastEnough && !(wpP.hc > 0.5 && wpP.ph > 0.55 && !(wpP.ph < 1 && wpP.teto > 1.0 && wpP.teto < 90)) && wpP.f > 0.2 * smooth(0.8, 2, wpP.A)
      || !d && S.vz < -C * 0.78 && Math.cos(S.heading) < -0.4 && wpP.w && wpP.ph > 1.15 && wpP.A > 0.6 && wpP.front < 13 && wpP.front > -3 && !(wpP.teto < 1.2);   // já quebrou: dá para levantar na espuma também
    S.canCatch = canCatch;
    const tooSlowBig = !d && onFace && toShore && !fastEnough && Hn > 8;
    // lábio caindo em cima de quem está remando (no ponto de impacto): sem duck dive, é vaca
    let lipIncoming = false, foamEta = 99;
    for (const w of W) {
      const fr = w.zc - S.pos.z, aw = brokenAge(w, S.pos.x);
      if (aw > w.land * 0.6 && fr > -2 && fr < 18) foamEta = Math.min(foamEta, Math.max(0, (fr - 4) / C));
      if (hollowAt(w, S.pos.x) >= 0.5 && aw > -0.8 && aw < w.land && fr > 0 && fr < 12) lipIncoming = true;
    }
    if (!(wpP.teto < 0.45)) S.lipT = 0;
    if (tw0 && !canCatch && prot < 0.5) {
      const wp = wavePos(S.pos.x, S.pos.z, h);
      if (wp.hc > 0.5 && wp.A > 1.5) {
        // na crista quando o lábio está saindo: a água sobe a parede e te leva junto por cima da bancada
        if (wp.ph > 0.05 && wp.ph < 0.6 && wp.u > -0.12 && wp.u < 0.2 && wp.f > 0.8) wipeout('o lábio te sugou por cima da bancada · fure a onda (ESPAÇO) antes', 'falls');
        // embaixo do lábio: quando não cabe mais ninguém entre a água e ele, é na cabeça
        else if (wp.teto < 0.45 && wp.ph > 0.3 && (S.lipT = (S.lipT || 0) + dt) > 0.12) wipeout('o lábio caiu na sua cabeça · aperte ESPAÇO para furar a onda', 'lip');
      }
    }
    if (S.mode !== 'paddle') { /* tomou a vaca agora */ }
    else if (d) (hud.wave.textContent = '', setHint(d.rel ? 'Subindo do outro lado…' : 'Furando a onda… segure <b>ESPAÇO</b> embaixo · fôlego ' + Math.max(0, d.max - d.t).toFixed(1).replace('.', ',') + ' s'));
    else if (canCatch) { setHint(g.gz > 1.3 ? 'Drop atrasado! <b>ESPAÇO</b> e vire de lado para não enterrar o bico' : '<b>ESPAÇO</b> ficar de pé!'); if (jump) { startRide(); } }
    else if (jump && S.duckCool <= 0 && depth > 1.0 && !toShore && !tooSlowBig) {   // duck dive só remando para o fundo
      S.duck = { t: 0, D: 0.8 + 0.5 * clamp(S.speed / 4, 0, 1), max: 1.8, rel: 0, absorbed: 0 };
      emit(S.pos.x + fx, h + 0.1, S.pos.z + fz, 0, 2.2, 0, 14, 0.7); splashSound(0.35);
    }
    else if (tooSlowBig) setHint('Onda grande: reme mais forte (<b>W</b>)' + (CFG.board === 'short' ? ' ou troque para a <b>Gun</b> (B)' : ''));
    else if ((foamEta < 1.6 || lipIncoming) && depth > 1.0 && S.vz > -1) setHint((lipIncoming ? 'O lábio vai cair aí!' : 'Espuma chegando!') + ' <b>ESPAÇO</b> na hora certa para furar (duck dive)');
    else {
      let nextEta = 99, nw = null;
      for (const w of W) { if (w.zc > S.pos.z + 2 && brokenAge(w, S.pos.x) < 0) { const eta = (w.zc - S.pos.z) / C; if (eta < nextEta) { nextEta = eta; nw = w; } } }
      if (nextEta < 6) setHint('Vire para a praia (<b>A/D</b>) e reme forte (<b>W</b>)!');
      else if (nw && S.pos.z < nw.zBreak - 8) setHint('Reme para o fundo (<b>W</b>): essa onda quebra a ' + Math.round(nw.zBreak - SHORE) + ' m da areia, você está a ' + Math.round(S.pos.z - SHORE) + ' m');
      else setHint('<b>W</b> remar · <b>A/D</b> virar · espere no pico');
      if (nw && nextEta < 22) {
        const dx = nw.x0 - S.pos.x, side = dx * -Math.cos(camYaw);
        const peak = Math.abs(dx) < 12 ? 'você está no pico' : 'pico ' + Math.round(Math.abs(dx)) + ' m à ' + (side > 0 ? 'direita' : 'esquerda');
        hud.wave.textContent = (nw.set ? 'Série grande' : 'Próxima onda') + ' · ' + WTYPES[nw.type].name + ' (' + WTYPES[nw.type].desc + ')' + ' · ' + Math.ceil(nextEta) + 's · ' + peak;
      } else hud.wave.textContent = '';
    }
    if (canCatch) hud.wave.textContent = '';
    if (S.mode === 'paddle' && depth < 0.5) { S.duck = null; S.pos.y = 0; S.facing = S.heading; S.y = terrainH(S.pos.x, S.pos.z); enterWalk(); hud.wave.textContent = ''; }
    if (S.mode === 'paddle') setMode(S.duck ? 'Duck dive' : 'Remando', 'paddle');
    focus.set(rig.position.x, Math.max(rig.position.y, h - 0.15) + 0.9, rig.position.z);
    if (d && S.fundoD > 0.62) camFura(dt); else camFollow(dt, focus, S.heading, 7.5);
  }
  else if (S.mode === 'ride') {
    hud.wave.textContent = '';
    const r = S.ride; r.time += dt;
    const POP = 0.46, popping = r.time < POP;
    const BR = curBoard();
    const n0 = surfN(S.pos.x, S.pos.z - C * dt, _n1), slope = Math.hypot(n0.gx, n0.gz), sinT = Math.sqrt(Math.max(0, 1 - n0.y * n0.y));
    let wp = wavePos(S.pos.x, S.pos.z - C * dt, n0.h);
    const low = S.proneRide ? 1.15 : Math.max(cr, 0.75 * (S.autoCr || 0));
    // virar: quem manda é a borda. A prancha deita aos poucos e a curva abre com a velocidade
    boardDir(S.heading, n0, _f); const dir = Math.sign(_f.x) || 1, v0 = S.v.length();
    const rate = (3.6 - clamp(Math.hypot(S.vx, S.vz) / 8, 0, 1.6)) * BR.turn;
    /* Mão leve para cima: um toque só corrige a linha; subir até o lábio é para quem segura. 'quer' = vontade de ir ao
       lábio: cresce enquanto a pessoa segura firme para cima e some rápido quando ela solta. Sem ela, a parede tem um
       teto macio (topo): a prancha chega lá e corre de lado em vez de passar da crista. */
    const paraCima = ax * dir > 0 && Math.abs(_f.x) > 0.12, forte = smooth(0.4, 0.85, Math.abs(ax)), grandeK = smooth(2.5, 9, wp.A);
    S.axT = Math.abs(ax) > 0.12 && Math.sign(ax) === S.axS ? (S.axT || 0) + dt : 0; S.axS = Math.sign(ax);
    const quer0 = popping || Math.abs(ax) < 0.12 ? 0 : paraCima ? forte : Math.abs(_f.x) <= 0.12 ? S.quer || 0 : 0;
    S.quer = quer0 > (S.quer || 0) ? Math.min(quer0, (S.quer || 0) + dt / (0.6 + 0.35 * grandeK)) : Math.max(quer0, (S.quer || 0) - 3.5 * dt);
    const topo = lerp(0.62, 1.3, smooth(0.6, 1, S.quer));
    const mao = Math.sign(ax) * Math.pow(Math.abs(ax), 1.35) * (paraCima ? (0.38 + 0.62 * smooth(0, 0.42, S.axT)) * (1 - 0.25 * grandeK) : 1);
    let want = -mao * rate;
    // descer já de lado, para onde a onda abre (na onda que abre para os dois lados, para o lado em que você está virado)
    if (popping && Math.abs(ax) < 0.12 && wp.w) {
      const lado = wp.w.mode === 2 ? wp.w.dir : Math.abs(Math.sin(S.heading)) > 0.12 ? Math.sign(Math.sin(S.heading)) : Math.sign(S.pos.x - wp.w.x0) || 1;
      want = clamp(angDiff(lado * Math.PI * 0.62, S.heading) * 5, -3.2, 3.2);
    }
    if (Math.abs(ax) < 0.12 && !popping && slope > 0.12 && wp.i >= 0 && wp.u > -0.4 && Math.abs(_f.x) > 0.25) {
      // sem ninguém virando, o surfista segura a linha: aponta um pouco para baixo para ter velocidade, mais ainda se o
      // lábio está perto da cabeça ou se está alto demais
      const beta = Math.asin(clamp(-_f.y / Math.max(sinT, 0.05), -1, 1)), vp = Math.min(wp.w.vp, 16);
      let alvo = clamp(0.10 + (vp * 1.1 - Math.abs(S.v.x)) * 0.055, -0.12, 0.55);
      if (wp.f > 0.5) alvo += (wp.f - 0.5) * 2.2; alvo += clamp(S.climb / (3 + 2 * Math.sqrt(wp.A)), 0, 0.5) * smooth(0.25, 0.55, wp.f); if (wp.f < 0.22) alvo -= (0.22 - wp.f) * 3;
      if (wp.teto < 2.4) alvo += (2.4 - wp.teto) * 0.22;
      want = dir * clamp((clamp(alvo, -0.6, 1) - beta) * 4.5, -2.4, 2.4);
    }
    // soltou com o bico quase reto para a crista (ou um pouco virado para a espuma): volta sozinho para o lado que abre
    if (Math.abs(ax) < 0.12 && !popping && wp.w && slope > 0.12 && wp.u > -0.4 && wp.f > 0.3 && _f.y > 0) {
      const abre = wp.w.mode === 2 ? wp.w.dir : Math.sign(S.pos.x - wp.w.x0) || 1;
      if (_f.x * abre < 0.55) { const e = angDiff(abre * Math.PI * 0.56, S.heading); if (Math.abs(e) < 2.3) want = clamp(e * 5, -3.4, 3.4); }
    }
    // bico apontado demais para a crista sem querer: quanto mais perto do topo, mais deitada fica a linha
    if (!popping && slope > 0.12 && wp.i >= 0 && wp.u > -0.4 && S.quer < 0.95 && Math.abs(_f.x) > 0.12) {
      const beta = Math.asin(clamp(-_f.y / Math.max(sinT, 0.05), -1, 1)), lim = -0.12 - 1.5 * clamp(topo - wp.f, 0, 0.8);
      if (beta < lim) want = lerp(want, dir * clamp((lim - beta) * 6, 0, 3), 1 - S.quer);
    }
    S.av = lerp(S.av || 0, want, 1 - Math.exp(-(Math.abs(ax) > 0.12 ? 11 : 7) * dt));
    // bombear: afundar as pernas embaixo e esticar em cima empurra a prancha parede afora
    let thrust = r.time < 0.9 && slope > 0.15 ? 7 * (1 - r.time / 0.9) : 0;   // o empurrão de quem acabou de levantar
    if (ay > 0 && !popping && CFG.board !== 'long') { S.pumpPh += dt * 8.5; if (slope > 0.1) thrust = 6.2 * Math.max(0, Math.sin(S.pumpPh)); }
    // força da onda: quando ela quebra, a parede empurra quem está virado para o ombro até a velocidade em que a onda abre
    if (wp.w && wp.A > 0.8 && wp.a > -0.5 && Math.abs(_f.x) > 0.3 && dir === (wp.w.mode === 2 ? wp.w.dir : Math.sign(S.pos.x - wp.w.x0) || 1)) {
      const vp = Math.min(wp.w.vp, ay > 0 ? 17 : 13), falta = vp * (ay > 0 ? 1.28 : 1.12) - Math.abs(S.v.x);
      if (falta > 0) thrust = Math.max(thrust, Math.min(falta * 9, 26) * smooth(-0.5, 0.2, wp.a) * smooth(0.02, 0.14, wp.f) * smooth(3, 1.8, wp.ph));
    }
    const nosing = CFG.board === 'long' && !popping && ay > 0 && v0 > 3.5 && wp.f > 0.15;
    if (nosing && (S.noseK || 0) > 0.5) thrust += 2.0;
    // antes de a onda quebrar a parede é mansa: o surfista pisa atrás e segura a prancha nela, em vez de sair correndo na frente
    if (wp.w && wp.A > 0.7 && wp.f < 0.45 && wp.front > 0.3 * wp.L) { const seg = smooth(0.45, -0.15, wp.a), vq = (0.48 - wp.f) * 7; if (S.v.z < vq) S.v.z += Math.min(vq - S.v.z, 17 * dt) * seg; }
    const mv = surfMove(dt, S.av, { c0: BR.c0, c1: BR.c1, grip: BR.grip, hold: BR.hold, vmax: (BR.vmax + 4) * MODS.speed, thrust: thrust * MODS.speed, brake: ay < 0 ? 5 : 0, topo, sobeA: popping || !wp.w ? 0 : wp.A });
    const g = mv.n, h = g.h, gl = Math.hypot(g.gx, g.gz), depth = h - terrainH(S.pos.x, S.pos.z), climb = S.climb;
    const dHead = S.av * dt, tr = Math.abs(S.av), sp = Math.hypot(S.vx, S.vz);
    const wfm = waveAt(S.pos.x, S.pos.z).foam;
    wp = wavePos(S.pos.x, S.pos.z, h);
    const tw = wp.w, a = wp.a, hl = tw ? hollowAt(tw, S.pos.x) : 0, Hc = Math.max(wp.A, 0.5), front = wp.front, ld = wp.ld, fFace = wp.f;
    const nAng = Math.atan2(S.vx, S.vz);
    rig.position.set(S.pos.x, h + 0.04, S.pos.z);
    S.lean = lerp(S.lean || 0, clamp(S.av * v0 * 0.035, -0.62, 0.62), 1 - Math.exp(-9 * dt));
    orientRig(S.pos.x, S.pos.z, S.heading, S.lean, 1 - Math.exp(-14 * dt), 0, 0, 1.75);
    // Long: segurando W o surfista caminha até o bico ("hang ten"); na parede, o peso no bico faz a prancha correr
    S.noseK = lerp(S.noseK || 0, nosing ? 1 : 0, 1 - Math.exp(-2.5 * dt));
    if (nosing && S.noseK > 0.8) { r.noseT += dt; if (r.noseT >= 2 && !r.hangTen) { r.hangTen = true; award(r, 'Hang ten', 350, 'no bico'); chDone('bico'); } } else if (!nosing) r.noseT = 0;
    if (!r.giant && !popping && r.beach === 'canhao' && (r.H || 0) >= 15 && r.time > 3) { r.giant = true; chDone('gigante'); }
    // pontos de linha
    r.pts += sp * dt * 5;
    r.top = Math.max(r.top, sp);
    const fx = Math.sin(S.heading), fz = Math.cos(S.heading);
    // manobras: reconhecidas pela posição na parede quando a curva termina
    if (Math.abs(ax) > 0.45 && !popping) {
      if (!S.turn) S.turn = { acc: 0, f0: fFace, dx0: Math.sign(Math.sin(S.heading)), foam0: wfm, sp0: sp };
      S.turn.acc += Math.abs(dHead);
      if (v0 > 4 && Math.random() < dt * 30) emit(S.pos.x - fx * 0.7, h + 0.1, S.pos.z - fz * 0.7, -Math.cos(S.heading) * ax * 4, 1.5 + tr * 1.2, Math.sin(S.heading) * ax * 4, 3, 0.6);
    } else if (S.turn) {
      const t = S.turn; S.turn = null;
      if (t.acc > 0.9 && sp > 4.5) {
        const flipped = Math.sign(Math.sin(S.heading)) !== t.dx0 && t.dx0 !== 0;
        let name, base;
        const pocketSide = tw ? Math.sign(tw.x0 - S.pos.x) : 0;            // de que lado está a parte quebrando
        if (flipped && t.acc > 2.0 && tw && brokenAge(tw, S.pos.x) < 0 && Math.sign(Math.sin(S.heading)) === pocketSide) { name = 'Cutback'; base = 380; }
        else if (t.f0 > 0.62 && (t.foam0 > 0.35 || wfm > 0.35)) { name = 'Batida na espuma'; base = 420; }
        else if (t.f0 > 0.62) { name = 'Batida'; base = 300; }
        else if (t.f0 < 0.38) { name = 'Cavada de base'; base = 140; }
        else if (t.acc > 1.3) { name = 'Rasgada'; base = 220; }
        if (name) {
          const rep = r.moves[name] = (r.moves[name] || 0) + 1;
          const varF = Math.pow(0.6, rep - 1);                               // juiz premia variedade
          const pts = Math.round(base * clamp(t.sp0 / 10, 0.6, 1.5) * clamp(t.acc / 1.6, 0.7, 1.4) * varF);
          award(r, name, pts * curBoard().moveK, rep > 1 ? 'repetida' : '');
          if (Object.keys(r.moves).length >= 4) chDone('variedade');
          const n = 18 + t.acc * t.sp0 * 1.2;
          emit(S.pos.x - fx * 0.6, h + 0.2, S.pos.z - fz * 0.6, -fx * 2 + -Math.cos(S.heading) * 3, 3 + t.sp0 * 0.25, -fz * 2 + Math.sin(S.heading) * 3, n, 1.4);
          emitMist(S.pos.x, h + 1, S.pos.z, -fx, 0.6, -fz, 2, 1, 1.4);
        }
      }
    }
    // floater: deslizar por cima da espuma na crista
    if (tw && a > ld && fFace > 0.75 && wfm > 0.45 && Math.abs(S.vx) > 6.5) {
      S.floatT += dt;
      if (S.floatT > 0.7 && !r.floated) { r.floated = true; award(r, 'Floater', 320); }
    } else { S.floatT = 0; if (fFace < 0.4) r.floated = false; }
    // spray de rabeta
    if (sp > 7 && Math.random() < dt * 9 * Math.min(1, 0.3 + tr)) emit(S.pos.x - fx * 0.9, h + 0.1, S.pos.z - fz * 0.9, -fx * 1.5, 1.4, -fz * 1.5, 3, 0.4, 0.4);
    // pose em pé: comprime na base da curva, estica no topo, deita para dentro da curva
    if (!S.proneRide) {
      const forca = clamp(Math.abs(S.av) * v0 / 26, 0, 1), bomba = ay > 0 && CFG.board !== 'long' ? -Math.sin(S.pumpPh) * 0.22 : 0;
      const alvo = 0.42 + 0.42 * forca + bomba + (ay < 0 ? 0.18 : 0) + 0.45 * low + 0.12 * smooth(9, 15, v0) + (S.toco || 0) * 0.6 + Math.sin(clock * 5.3) * 0.02 * clamp(v0 / 8, 0, 1);
      S.agacha = lerp(S.agacha == null ? 0.5 : S.agacha, alvo, 1 - Math.exp(-9 * dt)); S.toco = Math.max(0, (S.toco || 0) - 2.2 * dt);
      posturaSurf(tgt, { vira: clamp(S.av / 2.3, -1.2, 1.2), baixo: S.agacha, tubo: Math.max(S.tubeCam || 0, 0.8 * cr), bico: S.noseK || 0, peso: ay < 0 ? -0.8 : climb > 3 ? -0.5 : thrust > 1 ? 0.35 : 0, rola: rolaCorpo() * 0.42 });
    }
    if (S.proneRide) {
      // deitado: mãos segurando o bico, cabeça levantada, pernas batendo pé de pato, corpo inclina na curva
      const kick = Math.sin(clock * 9) * (ay > 0 ? 0.45 : 0.15);
      Object.assign(tgt, { hipsY: 0.95, spX: -0.15, spY: 0, spZ: ax * 0.35, hdX: -0.85, hdY: 0,
        shLx: -1.55, shRx: -1.55, shLz: 0.3, shRz: -0.3, elL: -0.7, elR: -0.7,
        hpLx: 0.15 + kick, hpRx: 0.15 - kick, hpLz: 0.08, hpRz: -0.08, knL: 0.9 + kick * 0.6, knR: 0.9 - kick * 0.6 });
    }
    poseK = popping ? 1 : 1 - Math.exp(-13 * dt);
    if (S.proneRide) { hero.quaternion.copy(Q_PRONE); hero.position.set(0, 0.15, -0.5); tgt.pe = 0; }
    else if (popping) {
      /* Levantar em três tempos: as mãos empurram a prancha, os pés passam por baixo do corpo, o corpo gira e sobe. */
      const k = r.time / POP, e1 = smooth(0, 0.45, k), e2 = smooth(0.25, 0.85, k), e3 = smooth(0.55, 1, k), P = Object.assign({}, tgt);
      for (const q of ['spX', 'spY', 'spZ', 'hdX', 'hdY', 'qX', 'qY', 'qZ', 'elL', 'elR', 'shLx', 'shRx', 'shLz', 'shRz']) P[q] = lerp({ spX: -0.35, hdX: -0.7, elL: -0.5 + 0.45 * e1, elR: -0.5 + 0.45 * e1, shLx: -1.05, shRx: -1.05, shLz: 0.22, shRz: -0.22 }[q] || 0, tgt[q], e3);
      P.hipsY = lerp(0.95, lerp(0.42, tgt.hipsY, e3), e2); P.ik = smooth(0.2, 0.6, k); P.pe = e2; P.fLz = lerp(-0.75, tgt.fLz, e2); P.fRz = lerp(-0.85, tgt.fRz, e2); P.fLy = tgt.fLy + 0.12 * Math.sin(Math.PI * e2); P.fRy = tgt.fRy + 0.06 * Math.sin(Math.PI * e2);
      P.hpLx = lerp(0.1, -1.4, e2); P.hpRx = lerp(0.1, -1.4, e2); P.knL = lerp(0.3, 2, e2); P.knR = lerp(0.3, 2, e2);
      Object.assign(tgt, P); Object.assign(cur, P);
      Q_RY.setFromAxisAngle(_k1.set(0, 0, 1), tgt.raR * e3).multiply(Q_STANCE); hero.quaternion.copy(S.popQ0).slerp(Q_RY, e2);
      hero.position.set(lerp(S.popP0.x, tgt.raX, e2), lerp(S.popP0.y + 0.10 * e1, 0, e2) + 0.16 * Math.sin(Math.PI * e2), lerp(S.popP0.z, tgt.raZ, e2));
    }
    else { for (const q of ['raR', 'raX', 'raZ']) cur[q] = lerp(cur[q], tgt[q], poseK); corpoNaPrancha(); }
    // aéreo: sair pela crista subindo rápido
    const rampa = !popping && fFace > 0.5 && climb > 1.6;
    if (rampa && (jump || (mv.voou > 1.6 && fFace > 0.72 && climb > 3))) {
      S.mode = 'air'; S.y = h + 0.05; S.vy = climb * 0.95 + (jump ? 2.8 : 0.6); S.spin = 0; S.spinV = S.av * 0.6;
      S.vz = Math.min(S.vz, -C - 0.6);                       // sai para a frente da onda, senão cai atrás dela
      emit(S.pos.x, h, S.pos.z, 0, 4, 0, 30, 1.6); splashSound(0.3);
    }
    // tubo e fechadeira
    /* O tubo é medido no desenho da onda: 'teto' é quanto sobra entre a água embaixo da prancha e o lábio em cima da
       cabeça. Cabe? Está no tubo. Não cabe? O lábio pegou você (caindo) ou o tubo fechou (depois de cair). */
    const altura = S.proneRide ? 0.42 : lerp(1.1, 0.54, Math.min(low, 1));
    const teto = wp.teto, dentro = teto < 90 && wp.u > 0;
    const covered = dentro && teto >= altura && Hc > 1.0;
    S.autoCr = lerp(S.autoCr || 0, dentro ? clamp((2.1 - teto) / 1.0, 0, 1) : 0, 1 - Math.exp(-7 * dt));   // abaixa sozinho quando o teto desce
    S.hitT = dentro && teto < altura ? (S.hitT || 0) + dt : 0;
    const naRaiz = fFace > 0.6 && wp.ph < 0.85;               // colado na raiz do lábio: ele leva junto
    S.manob = Math.abs(ax) > 0.5 ? 0.9 : Math.max(0, (S.manob || 0) - dt);
    const folga = Math.max(r.time < 2.6 ? 0.42 : r.time < 7 ? 0.28 : 0.14, S.manob > 0 ? 0.36 : 0);            // logo depois do drop dá tempo de se encolher e escapar
    const crashed = S.hitT > folga && !naRaiz && Hc > 1.35, closedOut = crashed && wp.ph > 1.2;
    const inPocket = wp.hc > 0.5 ? wp.ph < 1.75 : wp.ph < 1.2;             // espuma de crista/lábio, não água branca
    const closing = !covered && tw && tw.close > 0.5 && a > -1.2 && a < ld * 0.25 && front < Hc * 1.4;
    S.tubeCam = lerp(S.tubeCam || 0, covered ? 1 : 0, 1 - Math.exp(-3 * dt));
    if (covered) {
      S.tubeT += dt; r.maxTube = Math.max(r.maxTube || 0, S.tubeT);
      const deep = clamp(front / (Hc * 1.2), 0, 1);
      r.pts += sp * dt * (10 + 10 * deep) * (1 + 0.3 * cr);   // agachado lá no fundo vale mais
      if (cr > 0.6 && !S.proneRide) S.tubeLow = true;
      shakeT = Math.max(shakeT, 0.18); if (Math.random() < dt * 3) dropsT = Math.max(dropsT, 0.7);
    } else if (S.tubeT > 0 && !crashed) {
      if (S.tubeT > 0.5) { const b = Math.round((400 + S.tubeT * 450) * (S.tubeLow ? 1.2 : 1)); award(r, (S.tubeT > 2.5 ? 'Tubaço!' : 'Tubo!') + (S.tubeLow ? ' agachado' : ''), b, S.tubeT.toFixed(1).replace('.', ',') + ' s lá dentro'); if (S.tubeT >= 2) chDone('tubo2'); }
      S.tubeT = 0; S.tubeLow = false;
    }
    // fim da onda
    // subiu demais na hora em que o lábio sai: a água da crista sobe e te leva junto ("over the falls")
    const naCrista = !popping && wp.hc > 0.5 && Hc > 1.3 && wp.ph > 0.02 && wp.ph < 0.8 && ((wp.u > -0.3 && wp.u < 0.16 && fFace > 0.84 && climb > -1.5) || (S.hitT > folga && naRaiz));
    S.suckT = naCrista ? (S.suckT || 0) + dt : 0;
    if (S.mode === 'air') { S.tubeT = 0; }
    else if (S.suckT > (S.quer > 0.6 ? 0.16 : 0.4)) { S.tubeT = 0; wipeout('subiu na crista na hora errada: o lábio te sugou e te jogou junto', 'falls'); }
    else if (crashed) { const inTube = S.tubeT > 0.3; S.tubeT = 0; wipeout(closedOut ? (inTube ? 'o tubo fechou com você dentro · acelere (W) para sair antes' : 'a onda fechou em cima') : 'o lábio caiu bem na sua cabeça', closedOut ? 'close' : 'lip'); }
    else if (act && !popping) { endRide('kick'); S.speed = Math.min(sp * 0.4, 4); S.wx = S.wz = 0; enterPaddle(false); }
    else if (depth < 0.55 && sp > 1.2 && !S.proneRide) { toSkim(); pop('Skim', 'em pé, deslizando na areia'); }
    else if (depth < 0.55) { endRide('shore'); S.facing = S.heading; S.y = terrainH(S.pos.x, S.pos.z); enterWalk(); }
    else if ((S.foamT = !popping && !covered && !inPocket && wfm > 0.7 && Math.abs(Math.sin(S.heading)) > 0.55 && Hc > 0.8 ? (S.foamT || 0) + dt * clamp(Hc / 2, 0.6, 1.6) * (1 - 0.45 * low) / BR.tol : Math.max(0, (S.foamT || 0) - dt)) > (r.time < 5 ? 4 : 2.6)) wipeout('a espuma pegou a prancha de lado', 'foam');
    else if ((S.slipT = !popping && mv.slip > 9 * BR.tol && Math.abs(ax) > 0.6 ? (S.slipT || 0) + dt : Math.max(0, (S.slipT || 0) - 2 * dt)) > 0.5 / (1 + 0.3 * cr)) wipeout('a rabeta soltou na curva', 'rail');
    else if (!tw || wp.u < -0.75 || (fFace < 0.12 && S.vz > -C * 0.45 && gl < 0.08) || (h < 0.35 && sp < 2.5)) { S.lostT += dt; if (S.lostT > 0.7) { endRide('lost'); S.speed = sp * 0.5; S.wx = S.wz = 0; enterPaddle(false); } }
    else S.lostT = 0;
    if (S.mode === 'ride') {
      if (popping) setHint('Levantando…');
      else if (covered) setHint('<b>DENTRO DO TUBO!</b> <b>Ctrl</b> abaixa · <b>S</b> estola para ficar fundo · <b>W</b> acelera para sair');
      else if (closing) setHint('Vai fechar tudo! Aperte <b>E</b> para sair da onda');
      else if (rampa) setHint('<b>ESPAÇO</b> agora para voar!');
      else if (fFace < 0.3 && sp > 6) setHint('Embaixo da onda: vire forte (<b>A/D</b>) para a cavada de base');
      else if (fFace > 0.7) setHint('No topo: vire de volta para a batida, ou siga de lado no trim');
      else setHint((CFG.board === 'long' ? '<b>W</b> anda até o bico' : '<b>W</b> bombeia na descida') + ' · <b>A/D</b>: toque ajusta a linha, segure para ir ao lábio · <b>S</b> estola · <b>E</b> sai');
      setMode(covered ? 'No tubo' : 'Surfando', 'ride');
    }
    focus.set(rig.position.x, rig.position.y + (S.proneRide ? 0.75 : 1.3 - 0.6 * cr), rig.position.z);
    // câmera um pouco para o lado da praia, para a parede da onda ficar sempre na tela
    let camYawT = Math.atan2(S.vx * 0.6 + fx * 0.4, S.vz * 0.6 + fz * 0.4); { const l = Math.abs(Math.sin(camYawT)); if (l > 0.5 && fFace > -0.1) camYawT = Math.sign(camYawT) * (Math.abs(camYawT) - 0.5 * smooth(0.5, 0.9, l)); }
    camFollow(dt, focus, camYawT, 8.5);
  }

  else if (S.mode === 'air') {
    S.pos.x = clamp(S.pos.x + S.vx * dt, -BH, BH); S.pos.z = clamp(S.pos.z + S.vz * dt, -95, Z0 - 20);
    S.vy -= GSURF * (MODS.lowGrav ? 0.3 : 1) * dt; S.y += S.vy * dt;
    S.spinV = lerp(S.spinV || 0, -ax * 7.2, 1 - Math.exp(-(Math.abs(ax) > 0.1 ? 5 : 1.6) * dt)); S.spin += S.spinV * dt;   // o giro tem inércia
    if (S.ride) S.ride.pts += dt * 30;
    rig.position.set(S.pos.x, S.y, S.pos.z);
    const yaw = S.heading + S.spin;
    vF.set(Math.sin(yaw), 0, Math.cos(yaw)); vUp.set(0, 1, 0); vR.crossVectors(vUp, vF);
    tmpM.makeBasis(vR, vUp, vF); tmpQ.setFromRotationMatrix(tmpM);
    tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), clamp(-S.vy * 0.04, -0.4, 0.4)));
    rig.quaternion.slerp(tmpQ, 1 - Math.exp(-14 * dt));
    if (S.proneRide) { hero.quaternion.copy(Q_PRONE); hero.position.set(0, 0.15, -0.5); Object.assign(tgt, { hipsY: 0.95, spX: -0.3, hdX: -0.8, shLx: -1.6, shRx: -1.6, shLz: 0.3, shRz: -0.3, elL: -0.7, elR: -0.7, hpLx: 0.5, hpRx: 0.5, knL: 1.6, knR: 1.6, pe: 0 }); }
    else {   // no ar: joelhos no peito, mão da frente agarra a borda, a de trás abre para o giro
      const gira = clamp((S.spinV || 0) / 6, -1, 1), sobe = clamp(S.vy / 6, -1, 1); posturaSurf(tgt, { vira: gira * 0.8, baixo: 0.95 - 0.35 * Math.max(0, -sobe), tubo: 0, bico: 0, peso: 0, rola: 0 });
      if (Math.abs(S.spin) > 1 || S.vy < 2.5) { const k = smooth(-6, 1, S.vy); tgt.shLx = lerp(tgt.shLx, -0.95, k); tgt.shLz = lerp(tgt.shLz, 0.12, k); tgt.elL = lerp(tgt.elL, -0.12, k); tgt.spX = lerp(tgt.spX, 0.95, k); tgt.shRz = lerp(tgt.shRz, -1.7, k); }
      S.agacha = 0.95; for (const q of ['raR', 'raX', 'raZ']) cur[q] = lerp(cur[q], tgt[q], poseK); corpoNaPrancha();
    }
    const h = waterH(S.pos.x, S.pos.z);
    if (S.y <= h + 0.04 && S.vy < 0) {
      let rem = angDiff(S.spin, 0); const half = Math.round(Math.abs(S.spin) / Math.PI);
      const deg = half * 180;
      const clean = Math.abs(rem) < 0.75, reverse = Math.abs(Math.abs(rem) - Math.PI) < 0.75;
      if (clean || reverse) {
        S.mode = 'ride'; S.heading = S.heading + S.spin + (reverse ? 0 : 0);
        if (reverse) S.heading += Math.PI;
        // a parede recebe a prancha: só o que bate de frente na água se perde
        const nl = surfN(S.pos.x, S.pos.z, _n1), v = S.v; v.set(S.vx, S.vy, S.vz + C); const bate = -(v.x * nl.x + v.y * nl.y + v.z * nl.z);
        v.x += nl.x * bate; v.y += nl.y * bate; v.z += nl.z * bate; v.multiplyScalar(0.94); S.vx = v.x; S.vz = v.z - C;
        if (bate > 11.5) { S.mode = 'air'; wipeout('caiu seco no plano', 'air'); }
        S.av = 0; S.suckT = 0; S.hitT = 0; S.lostT = 0; S.toco = clamp(bate / 9, 0.2, 1);   // as pernas absorvem o pouso
        const bonus = 350 + deg * 2.5; if (S.mode === 'ride') award(S.ride, S.proneRide ? (deg >= 360 ? 'El rollo ' + deg + '°' : deg ? 'ARS ' + deg + '°' : 'Aéreo deitado') : deg >= 180 ? 'Aéreo ' + deg + '°' : 'Aéreo', bonus);
        if (deg >= 360 && S.mode === 'ride') chDone('aereo360');
        emit(S.pos.x, h, S.pos.z, 0, 3, 0, 40, 1.8); splashSound(0.6);
      } else { S.heading += S.spin; wipeout('caiu de lado no aéreo', 'air'); }
    }
    setHint('<b>A/D</b> girar no ar · aterrisse alinhado');
    setMode('No ar', 'ride');
    focus.set(rig.position.x, rig.position.y + 1.2, rig.position.z);
    camFollow(dt, focus, Math.atan2(S.vx, S.vz), 9);
  }
  else if (S.mode === 'wipe') {
    // nadar para cima: depois de 0,8 s, W ou ESPAÇO aumentam o empuxo
    const hT = RD.holdT || 2;
    RD.swim = !RD.carry && RD.t > Math.max(0.8, hT * 0.8) && (ay > 0 || keys.Space) ? 0.7 : 0;
    rdUpdate(dt);
    const pel = RD.p[RI.pel], che = RD.p[RI.che];
    S.pos.set(pel.x, 0, pel.z);
    S.vx = (pel.x - RD.o[RI.pel].x) / RD_H; S.vz = (pel.z - RD.o[RI.pel].z) / RD_H;
    const h = waterH(pel.x, pel.z);
    // respingo quando alguma parte do corpo fura a superfície rápido
    for (let i = 0; i < 15; i += 2) {
      const p = RD.p[i], o = RD.o[i], vy = (p.y - o.y) / RD_H;
      if (Math.abs(p.y - RD.wh[i]) < 0.15 && Math.abs(vy) > 1.2 && Math.random() < dt * 20) emit(p.x, RD.wh[i], p.z, 0, 1.2 + Math.abs(vy) * 0.3, 0, 3, 0.6);
    }
    const under = che.y < RD.wh[RI.che] - 0.25;
    RD.sub = lerp(RD.sub || 0, under && !RD.carry ? 1 : 0, 1 - Math.exp(-(under ? 9 : 6) * dt));
    if (under) {
      const pt = RD.p[(Math.random() * 15) | 0]; if (Math.random() < dt * (14 + 60 * RD.arM) * sprayMul()) spawn(5, pt.x + rs(0.25), pt.y + rs(0.2), pt.z + rs(0.25), 0, 0.5, 0, 0.008 + Math.random() * Math.random() * 0.035, 3, 0.75);
      if (RD.t < hT && Math.random() < dt * 5) { const he = RD.p[RI.hea]; for (let q = 0; q < 4; q++) spawn(5, he.x + rs(0.08), he.y + rs(0.05), he.z + rs(0.08), 0, 1, 0, 0.012 + Math.random() * 0.03, 3, 0.85); }   // ar escapando
      if (RD.arM > 0.12 && Math.random() < dt * 34 * RD.arM * sprayMul()) { const f = RD.fv[0]; spawn(1, pel.x + rs(2.2), pel.y + rs(1.3), pel.z + rs(2.2), f.x * 0.6, f.y * 0.6, f.z * 0.6, 0.5 + Math.random() * 0.9, 0.9, 0.42); }   // nuvens de água branca
    }
    if (!RD.carry && ((RD.t > hT && !under && RD.wf[RI.che] < 0.7) || (RD.t > hT + 1.2 && !under) || RD.t > hT + 3.5)) rdEnd();
    if (S.mode === 'wipe') {
      setHint(RD.carry ? '<b>O lábio te levou!</b> lá vai você junto com a onda…' : RD.t < hT ? 'Caldo! Segura o fôlego… ' + (hT - RD.t).toFixed(1).replace('.', ',') + ' s' : under ? 'Nade para cima: <b>W</b> ou <b>ESPAÇO</b>' : 'Subindo na prancha…');
      setMode('Vaca', 'wipe'); hud.wave.textContent = '';
    }
    if (RD.t < dt * 1.5) { vacaLugar = 0; vacaTapado = 0; }
    if (RD.sub > 0.35 || !camVaca(dt, pel)) camCaldo(dt, pel, che, h);
    focus.set(pel.x, Math.max(h, pel.y) + 0.8, pel.z);
  }
  if (S.mode !== 'wipe') applyPose(tgt, poseK); hero.userData.ch.molhado = lerp(hero.userData.ch.molhado, S.mode === 'walk' && waterH(S.pos.x, S.pos.z) - terrainH(S.pos.x, S.pos.z) < 0.4 ? 0 : 1, 1 - Math.exp(-(S.mode === 'walk' ? 0.03 : 3) * dt));
  recoverBlend(dt);

  // HUD
  const curPts = S.ride ? S.ride.pts : 0;
  hud.now.textContent = fmt(curPts); hud.total.textContent = fmt(S.total); hud.best.textContent = fmt(S.best);
  const hs = fmtNota(heatScore()); if ($('sHeat').textContent !== hs) $('sHeat').textContent = hs;
  const speedNow = S.mode === 'paddle' ? Math.hypot(S.vx, S.vz) : (S.mode === 'walk' ? Math.hypot(S.vx, S.vz) : Math.hypot(S.vx, S.vz));
  hud.spd.textContent = Math.round(speedNow * 3.6);
  const tideTxt = 'Maré ' + (TIDE_RATE > 0.15 ? 'enchendo' : TIDE_RATE < -0.15 ? 'vazando' : TIDE > 0 ? 'cheia' : 'baixa') + ' · ' + (LEVEL >= 0 ? '+' : '') + LEVEL.toFixed(1).replace('.', ',') + ' m';
  const windTxt = (Math.abs(ENV.wind) < 0.15 ? 'sem vento' : (ENV.wind > 0 ? 'terral ' : 'maral ') + Math.round(ENV.kmh) + ' km/h') + (ENV.rain > 0.2 ? ' · chuva' : ENV.cloud > 0.55 ? ' · nublado' : '');
  const envTxt = tideTxt + ' · ' + windTxt + ' · ' + Math.round(ENV.temp) + '°C · umidade ' + Math.round(ENV.hum) + '%' + (ENV.storm > 0.6 ? ' · mar agitado' : ENV.storm < 0.22 ? ' · mar calmo' : '');
  if (envTxt !== S.tideTxt) { S.tideTxt = envTxt; $('tide').textContent = envTxt; $('tide').title = ENV.wind > 0.15 ? 'Terral: ondas mais cavadas e lisas' : ENV.wind < -0.15 ? 'Maral: ondas mais moles e mar picado' : ''; }

  if (IS_TOUCH) {
    const a = S.mode === 'ride' ? 'Sair' : S.mode === 'skim' ? 'Descer' : S.hasBoard ? 'Largar' : 'Prancha';
    const j = S.mode === 'paddle' ? (S.canCatch ? 'Em pé' : 'Furar') : S.mode === 'ride' || S.mode === 'air' ? 'Aéreo' : S.mode === 'skim' ? 'Ollie' : S.hasBoard ? 'Skim' : 'Pular';
    if (touchLbl.a !== a) { touchLbl.a = a; $('tAct').textContent = a; }
    if (touchLbl.j !== j) { touchLbl.j = j; $('tJump').textContent = j; }
  }
  placeSun(focus);
}

/* algo da onda tapa a vista entre o surfista e a câmera? (água por cima da linha ou o lábio do tubo) */
function camBlocked(f, p) {
  for (let k = 2; k <= 10; k++) {
    const t = k / 10, x = f.x + (p.x - f.x) * t, y = f.y + (p.y - f.y) * t, z = f.z + (p.z - f.z) * t;
    if (y < waveAt(x, z, _lw).h + 0.2) return true;
    const l = lipAt(x, z); if (l && y > l.lo - 0.2 && y < l.hi + 0.2) return true;
  }
  return false;
}
/* A câmera nunca fica embaixo d'água. Antes o piso valia só para o alvo da câmera: o lerp atrasado e o tremor
   deixavam a câmera de verdade para trás enquanto a onda subia (vários m/s na parede) e a água sumia, porque a
   superfície só tinha face de cima. Agora o piso vale para a posição final, olhando a água num raio de 0,9 m
   (o plano de corte da lente também não pode encostar) com 0,55 m de folga. */
function keepCamAboveWater(tube = 0) {
  // no tubo a câmera está colada na parede: olhar a água num raio grande a empurrava para cima, para dentro do lábio
  const p = camera.position, r = lerp(0.9, 0.25, tube);
  const wmax = Math.max(waterH(p.x, p.z), waterH(p.x + r, p.z), waterH(p.x - r, p.z), waterH(p.x, p.z + r), waterH(p.x, p.z - r));
  const floor = Math.max(terrainH(p.x, p.z) + 0.5, wmax + lerp(0.55, 0.3, tube));
  if (p.y < floor) p.y = floor;
  if (tube > 0.3) {   // dentro do tubo: entre a água e o teto, mesmo que a parede ao lado seja alta
    const l = lipAt(p.x, p.z); if (!l || p.y > l.hi + 0.3) return; const w = waterH(p.x, p.z);
    p.y = Math.min(p.y, Math.max(w + 0.18, Math.min(l.lo - 0.3, w + 2))); return;
  }
  const l = lipAt(p.x, p.z); if (l && p.y > l.lo - 0.3 && p.y < l.hi + 0.3) p.y = l.hi + 0.35;   // nem dentro do lábio
}
// no caldo a câmera mergulha junto: fica perto, sempre debaixo da superfície, e balança com a água
const _cc = new V3(), _cl = new V3();
function camCaldo(dt, pel, che, h) {
  const m = _cl.addVectors(pel, che).multiplyScalar(0.5), a = camYaw + Math.sin(clock * 0.7) * 0.5, d = 2.7;
  _cc.set(m.x - Math.sin(a) * d, m.y - 0.25 + 0.2 * Math.sin(clock * 1.3), m.z - Math.cos(a) * d);
  const ter = terrainH(_cc.x, _cc.z) + 0.3, sup = waterH(_cc.x, _cc.z) - 0.35; _cc.y = Math.max(ter, Math.min(_cc.y, sup));
  if (eraDentro) camera.position.lerp(_cc, 1 - Math.exp(-7 * dt)); else camera.position.copy(_cc);
  const tr = CFG.shake ? 0.05 + 0.22 * RD.arM : 0; camera.position.x += rs(tr) * 0.4; camera.position.y += rs(tr) * 0.4; camera.position.y = Math.min(camera.position.y, waterH(camera.position.x, camera.position.z) - 0.2);
  camera.lookAt(m); camera.rotateZ(Math.sin(clock * 0.9) * 0.10 + 0.25 * RD.arM * Math.sin(clock * 2.1));
  if (Math.abs(camera.fov - 74) > 0.05) { camera.fov = lerp(camera.fov, 74, 1 - Math.exp(-5 * dt)); camera.updateProjectionMatrix(); }
}
// voando com o lábio ou boiando na espuma: a câmera fica do lado da praia, vendo a onda de frente
// furando a onda: a câmera afunda ao lado do surfista e vê a espuma passar por cima
function camFura(dt) {
  const p = rig.position, a = S.heading - 0.95 * (Math.sin(camYaw - S.heading) > 0 ? -1 : 1), d = 2.9; _cc.set(p.x - Math.sin(a) * d, p.y - 0.15, p.z - Math.cos(a) * d);
  _cc.y = Math.max(terrainH(_cc.x, _cc.z) + 0.3, Math.min(_cc.y, waterH(_cc.x, _cc.z) - 0.4)); if (eraDentro) camera.position.lerp(_cc, 1 - Math.exp(-10 * dt)); else camera.position.copy(_cc);
  camera.position.y = Math.min(camera.position.y, waterH(camera.position.x, camera.position.z) - 0.25); camera.lookAt(p.x, p.y + 0.35, p.z); camera.rotateZ(0.06 * Math.sin(clock * 1.4));
  if (Math.abs(camera.fov - 74) > 0.05) { camera.fov = lerp(camera.fov, 74, 1 - Math.exp(-5 * dt)); camera.updateProjectionMatrix(); }
}
let tuboTapado = 0; const _cv = new V3(); let vacaLugar = 0, vacaTapado = 0;
function vacaTapa(f, p) {   // tem água ou lábio entre a câmera e o corpo?
  const D = f.distanceTo(p);
  for (let k = 1; k <= 14; k++) {
    const t = k / 14; if (t * D < 0.8 && t < 0.4) continue; const x = lerp(f.x, p.x, t), y = lerp(f.y, p.y, t), z = lerp(f.z, p.z, t);
    if (y < waveAt(x, z, _lw).h + 0.05) return true;
    const l = lipAt(x, z); if (l && y > l.lo - 0.1 && y < l.hi + 0.1) return true;
  }
  return false;
}
// lugares possíveis: na frente da onda, ao longo do tubo (dos dois lados) e colado no corpo
function tuboPonto(f, dx, o) {   // dentro do tubo, dx metros ao longo da onda, entre a água e o teto
  o.set(f.x + dx, f.y - 0.1, f.z - 0.1); for (let k = 0; k < 16 && waterH(o.x, o.z + 0.25) > f.y - 0.25; k++) o.z -= 0.2;
  const w = waterH(o.x, o.z), l = lipAt(o.x, o.z); o.y = Math.max(o.y, w + 0.35); if (l && l.lo > w + 0.6) o.y = Math.min(o.y, l.lo - 0.3); return o;
}
function vacaPonto(n, f, A, lado, o) {
  if (n > 1) return tuboPonto(f, (n % 2 ? -lado : lado) * (n < 4 ? 4 : 2.4), o);
  const L = [[lado * (3 + 0.3 * A), 1.2 + 0.12 * A, -5.5 - 0.8 * A], [lado * 1.5, 0.5, -4 - 0.4 * A], [lado * (4 + 0.25 * A), 0.3, -1.6], [-lado * (4 + 0.25 * A), 0.3, -1.6], [lado * 2.6, 0.2, -0.9], [-lado * 2.6, 0.2, -0.9]][n];
  o.set(f.x + L[0], f.y + L[1], f.z + L[2]); const l = lipAt(o.x, o.z), h = Math.max(waterH(o.x, o.z) + 0.5, terrainH(o.x, o.z) + 0.6);
  o.y = Math.max(o.y, h + (n < 1 ? 0.6 : 0)); if (l && o.y > l.lo - 0.35 && o.y < l.hi + 0.4) o.y = n > 1 && l.lo - 0.4 > h - 0.2 ? l.lo - 0.4 : l.hi + 0.45; return o;
}
function camVaca(dt, pel) {   // devolve false quando não há de onde ver: aí a câmera mergulha
  const wp = wavePos(pel.x, pel.z, pel.y), A = clamp(wp.A, 1, 14) * smooth(3.2, 1.6, wp.ph), lado = Math.sin(camYaw) > 0 ? -1 : 1;
  const f = _cl.set(pel.x, Math.max(pel.y, waterH(pel.x, pel.z) - 0.1) + 0.3, pel.z); vacaPonto(vacaLugar, f, A, lado, _cc);
  const tapado = vacaTapa(f, _cc); let salta = false; vacaTapado = tapado ? vacaTapado + dt : 0;
  if (tapado && vacaTapado > 0.05) {
    let n = 0; while (n < 6 && vacaTapa(f, vacaPonto(n, f, A, lado, _cv))) n++;
    if (n < 6) { vacaLugar = n; _cc.copy(_cv); vacaTapado = 0; salta = vacaTapa(f, camera.position); } else if (vacaTapado > 0.12) return false;
  }
  if (salta) camera.position.copy(_cc); else camera.position.lerp(_cc, 1 - Math.exp(-(eraDentro ? 20 : 6) * dt));
  if (CFG.shake) { const q = Math.min(shakeT, 1) * 0.16; camera.position.x += rs(q); camera.position.y += rs(q); }
  keepCamAboveWater(vacaLugar > 1 ? 1 : 0); camera.lookAt(f); camYaw = Math.atan2(f.x - camera.position.x, f.z - camera.position.z);
  if (Math.abs(camera.fov - 62) > 0.05) { camera.fov = lerp(camera.fov, 62, 1 - Math.exp(-4 * dt)); camera.updateProjectionMatrix(); }
  return true;
}
function camFollow(dt, focus, autoYaw, dist) {
  if (autoYaw !== null && clock - lastLook > 1.6) camYaw += angDiff(autoYaw, camYaw) * (1 - Math.exp(-2.2 * dt));
  const tube = S.tubeCam || 0;
  const d = camDist;
  const cp = Math.cos(camPitch), sp = Math.sin(camPitch);
  const place = (yaw, dd) => new V3(focus.x - Math.sin(yaw) * cp * dd, focus.y + sp * dd, focus.z - Math.cos(yaw) * cp * dd);
  let want = place(camYaw, d), snap = 9;
  const onWave = S.mode === 'ride' || S.mode === 'air' || S.mode === 'paddle' || S.mode === 'wipe';
  if (onWave && camBlocked(focus, want)) {
    // a onda está entre a câmera e o surfista: gira a câmera para o lado da praia ou ao longo da onda
    let found = null;
    for (const off of [0.6, -0.6, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2]) { if (!camBlocked(focus, place(camYaw + off, d))) { found = off; break; } }
    if (found !== null) { camYaw += found * (1 - Math.exp(-5 * dt)); want = place(camYaw, d); }
    for (let dd = d * 0.8; dd > 1.6 && camBlocked(focus, want); dd *= 0.8) want = place(camYaw, dd);
    snap = 16;
  }
  /* Câmera de tubo: entra no tubo junto com você. Fica atrás, baixa, no mesmo ponto da parede (no eixo do tubo),
     olhando para a saída. Não passa pela checagem de "algo tapando", porque dentro do tubo o lábio está SEMPRE em volta
     (antes ela achava que estava tapado e ficava do lado de fora). */
  const tdx = Math.sign(S.vx) || 1;
  if (tube > 0.01 && S.mode === 'ride') {
    const back = S.proneRide ? 2.2 : 2.6;
    const tc = new V3();
    for (let q = back; q > 1; q -= 0.4) {   // onde o tubo já fechou atrás, a câmera chega mais perto
      tc.set(focus.x - tdx * q, focus.y - (S.proneRide ? 0.05 : 0.3), focus.z + 0.15);
      for (let k = 0; k < 14 && waterH(tc.x, tc.z + 0.25) > focus.y - 0.3; k++) tc.z -= 0.2;   // sai de dentro da parede
      const lq = lipAt(tc.x, tc.z); if (!lq || lq.lo - waterH(tc.x, tc.z) > 1.1) break;
    }
    const wtc = waterH(tc.x, tc.z); if (tc.y < wtc + 0.35) tc.y = wtc + 0.35;
    const lt = lipAt(tc.x, tc.z); if (lt && lt.lo > wtc + 0.5) tc.y = Math.min(tc.y, lt.lo - 0.3);
    want.lerp(tc, smooth(0, 1, tube));
    snap = lerp(snap, 12, tube); camera.position.z -= C * dt * tube;   // anda junto com a onda
    // o lábio fechou entre a câmera e o surfista: entra no tubo de uma vez, sem esperar a transição
    if (vacaTapa(focus, camera.position)) { if ((tuboTapado += dt) > 0.1 && !vacaTapa(focus, tc)) { want.copy(tc); camera.position.copy(tc); S.tubeCam = Math.max(tube, 0.9); tuboTapado = 0; } } else tuboTapado = 0;
  }
  const floor = Math.max(terrainH(want.x, want.z) + 0.5, waterH(want.x, want.z) + 0.45);
  if (want.y < floor) want.y = floor;
  camera.position.lerp(want, 1 - Math.exp(-snap * dt));
  if (CFG.shake && shakeT > 0) {
    const s = Math.min(shakeT, 1) * 0.35;
    camera.position.x += (Math.random() - 0.5) * s; camera.position.y += (Math.random() - 0.5) * s; camera.position.z += (Math.random() - 0.5) * s;
  }
  keepCamAboveWater(tube);
  if (tube > 0.01 && S.mode === 'ride') {
    // olha para a boca do tubo (à frente e um pouco para fora da parede) e inclina junto com a parede
    camera.lookAt(focus.x + tdx * 7 * tube, focus.y - 0.15 * tube, focus.z - 0.9 * tube);
    camera.rotateZ(-tdx * 0.16 * tube);
  }
  else camera.lookAt(focus);
  const moving = S.mode === 'ride' || S.mode === 'air';
  const fovT = 62 + (moving ? clamp(Math.hypot(S.vx, S.vz) * 0.6, 0, 13) : 0) + tube * 16;   // tubo: lente bem aberta
  if (Math.abs(camera.fov - fovT) > 0.05) { camera.fov = lerp(camera.fov, fovT, 1 - Math.exp(-3 * dt)); camera.updateProjectionMatrix(); }
}

/* ---------- Pós-processamento: brilho, reflexo do sol na lente, raios, cor ---------- */
const HAS_POST = !!(THREE.EffectComposer && THREE.RenderPass && THREE.ShaderPass && THREE.UnrealBloomPass);
let composer = null, bloomPass = null, gradePass = null;
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uSun: { value: new THREE.Vector2(0.5, 0.5) },
    uSunVis: { value: 0 }, uFlare: { value: 1 }, uRays: { value: 1 }, uGrain: { value: 1 }, uDrops: { value: 0 }, uTint: { value: new THREE.Color(1, 0.8, 0.55) }, uChroma: { value: 0.004 }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uTime; uniform vec2 uSun; uniform float uSunVis;
    uniform float uFlare; uniform float uRays; uniform float uGrain; uniform float uDrops; uniform vec3 uTint; uniform float uChroma;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 uv=vUv;
      vec2 asp=vec2(uRes.x/uRes.y,1.0);
      if(uDrops>0.001){
        vec2 g=uv*asp*6.0; vec2 id=floor(g); vec2 f=fract(g)-0.5;
        float r=hash(id); vec2 c=(vec2(hash(id+1.3),hash(id+2.7))-0.5)*0.55;
        float rad=0.1+0.22*r; float d=length(f-c);
        float m=smoothstep(rad,rad*0.5,d)*step(0.42,r)*uDrops;
        uv+=(f-c)*m*0.08;
      }
      vec2 dir=uv-0.5; float ca=uChroma*dot(dir,dir)*4.0;
      vec3 col=vec3(texture2D(tDiffuse,uv+dir*ca).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-dir*ca).b);
      if(uRays>0.0 && uSunVis>0.0){
        vec2 dl=(uv-uSun)/32.0; vec2 tc=uv; float illum=0.0; float decay=1.0;
        for(int i=0;i<32;i++){ tc-=dl; vec3 s=texture2D(tDiffuse,clamp(tc,0.001,0.999)).rgb; illum+=max(dot(s,vec3(0.299,0.587,0.114))-0.93,0.0)*decay; decay*=0.94; }
        col+=uTint*illum*0.16*uRays*uSunVis;
      }
      if(uFlare>0.0 && uSunVis>0.0){
        vec2 p=(uv-uSun)*asp; float d=length(p);
        float glow=exp(-d*9.0)*0.12+exp(-d*30.0)*0.45;
        float ang=atan(p.y,p.x);
        float star=(pow(abs(cos(ang*3.0)),60.0)+pow(abs(cos(ang*3.0+0.5)),90.0)*0.6)*exp(-d*4.0)*0.4;
        vec3 fl=uTint*(glow+star);
        vec2 axis=vec2(0.5)-uSun;
        for(int i=1;i<6;i++){
          float fi=float(i);
          vec2 gp=uSun+axis*(0.35*fi+0.15);
          float gd=length((uv-gp)*asp); float sz=0.015+0.022*fi;
          fl+=mix(uTint,vec3(0.35,0.75,1.0),fi/6.0)*smoothstep(sz,sz*0.3,gd)*0.07;
        }
        float ring=length((uv-(uSun+axis*1.7))*asp);
        fl+=vec3(0.55,0.85,1.0)*smoothstep(0.025,0.0,abs(ring-0.2))*0.05;
        col+=fl*uFlare*uSunVis;
      }
      float l=dot(col,vec3(0.299,0.587,0.114));
      col=mix(vec3(l),col,1.14);
      col=col*vec3(1.03,1.0,0.97);
      col=col/(1.0+max(col-0.9,0.0)*0.6);
      float v=smoothstep(1.05,0.3,length((vUv-0.5)*vec2(1.15,1.0)));
      col*=mix(1.0,0.55+0.45*v,uGrain);
      col+=(hash(vUv*uRes+fract(uTime)*91.7)-0.5)*0.035*uGrain;
      gl_FragColor=vec4(col,1.0);
    }`
};
if (HAS_POST) {
  try {
    composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(512, 512), 0.35, 0.4, 0.95);
    composer.addPass(bloomPass);
    gradePass = new THREE.ShaderPass(GradeShader);
    composer.addPass(gradePass);
  } catch (e) { composer = null; }
}
let dropsT = 0, shakeT = 0;
const _sv = new V3();
/* Debaixo d'água: tudo que está longe some no azul, com luz descendo da superfície. */
const mergulho = new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, uniforms: { uCorAgua, uTime: waterU.uTime, uAgua: { value: texAgua }, uSunDir: skyU.uSunDir, uSunColor: skyU.uSunColor },
  vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 uCorAgua; uniform float uTime; uniform sampler2D uAgua; uniform vec3 uSunDir; uniform vec3 uSunColor; varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=uCorAgua*mix(1.0,1.7,smoothstep(0.0,1.0,d.y));
    vec2 q=(d.xz-uSunDir.xz*0.4*d.y)/(1.35-d.y); float r=texture2D(uAgua,vec2(atan(q.y,q.x)*0.8,uTime*0.012)).b+texture2D(uAgua,vec2(atan(q.y,q.x)*1.7,0.3-uTime*0.02)).b-1.0; c+=(uSunColor*0.25+uCorAgua*0.6)*max(r,0.0)*smoothstep(-0.25,0.9,d.y); gl_FragColor=vec4(c,1.0); }` }));
mergulho.frustumCulled = false; mergulho.visible = false; scene.add(mergulho);
let eraDentro = false; const fogFora = { c: new THREE.Color(), n: 140, f: 900 };
/* Cordinha: 13 pontos presos no tornozelo de trás e na rabeta. Boia, arrasta na água e estica quando o surfista cai */
const LEASH = { n: 13, p: [], o: [], on: false, L: 2.3 };
{
  for (let i = 0; i < LEASH.n; i++) { LEASH.p.push(new V3()); LEASH.o.push(new V3()); }
  const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LEASH.n * 4 * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(LEASH.n * 4 * 3), 3));
  for (let i = 0; i < LEASH.n - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, a + 4, b, b, a + 4, b + 4); } g.setIndex(ix);
  LEASH.m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1d2226, roughness: 0.45, side: THREE.DoubleSide })); LEASH.m.frustumCulled = false; LEASH.m.visible = false; scene.add(LEASH.m);
}
const _cA = new V3(), _cB = new V3(), _cT = new V3(), _cU = new V3(), _cW = new V3();
function cordaUpdate(dt) {
  const K = LEASH, n = K.n, md = S.mode, liga = started && S.hasBoard !== false && (md === 'paddle' || md === 'ride' || md === 'air' || md === 'wipe') && hero.visible && board.visible && !REPLAY.on;
  K.m.visible = liga; if (!liga) { K.on = false; return; }
  hero.userData.ch.B.anR.getWorldPosition(_cA); _cB.set(0, 0.04, -(FORMAS[board.userData.tipo] || FORMAS.short).L * 0.43); board.localToWorld(_cB);
  const D = _cA.distanceTo(_cB), L = Math.max(K.L, D * 1.01), seg = L / (n - 1);
  if (!K.on || K.p[0].distanceTo(_cA) > 4) { K.on = true; for (let i = 0; i < n; i++) { const t = i / (n - 1); K.p[i].lerpVectors(_cA, _cB, t); K.p[i].y += 0.25 * Math.sin(t * Math.PI); K.p[i].z += 0.4 * Math.sin(t * Math.PI); K.o[i].copy(K.p[i]); } }
  const h = Math.min(dt, 1 / 30), sup = waterH((_cA.x + _cB.x) / 2, (_cA.z + _cB.z) / 2);
  for (let i = 1; i < n - 1; i++) {
    const p = K.p[i], o = K.o[i], na = p.y < sup + 0.02, k = na ? 0.86 : 0.985, vx = (p.x - o.x) * k, vy = (p.y - o.y) * k, vz = (p.z - o.z) * k; o.copy(p);
    p.x += vx; p.y += vy + (na ? 1.2 : -9.8) * h * h; p.z += vz; if (md !== 'wipe' && !(S.duck && S.fundoD > 0.2) && p.y < sup - 0.05) p.y = sup - 0.05;
  }
  for (let it = 0; it < 8; it++) {
    K.p[0].copy(_cA); K.p[n - 1].copy(_cB);
    for (let i = 0; i < n - 1; i++) { const a = K.p[i], b = K.p[i + 1]; _cT.subVectors(b, a); const d = _cT.length() || 1e-6; if (d < seg) continue; const q = (d - seg) / d, wa = i === 0 ? 0 : i === n - 2 ? 1 : 0.5, wb = i === n - 2 ? 0 : i === 0 ? 1 : 0.5; a.addScaledVector(_cT, q * wa); b.addScaledVector(_cT, -q * wb); }
    if (md !== 'wipe') for (let i = 2; i < n - 1; i++) { const p = K.p[i]; if (Math.abs(p.x - _cB.x) < 1.2 && p.y < _cB.y && D < 1.2) p.y += (_cB.y - p.y) * 0.3; }   // descansa em cima da prancha
  }
  K.p[0].copy(_cA); K.p[n - 1].copy(_cB);
  const P = K.m.geometry.attributes.position, N = K.m.geometry.attributes.normal, r = 0.0075;
  for (let i = 0; i < n; i++) {
    _cT.subVectors(K.p[Math.min(i + 1, n - 1)], K.p[Math.max(i - 1, 0)]).normalize(); _cU.set(0, 1, 0); if (Math.abs(_cT.y) > 0.9) _cU.set(1, 0, 0); _cW.crossVectors(_cT, _cU).normalize(); _cU.crossVectors(_cW, _cT);
    for (let k = 0; k < 4; k++) { const c = [1, 0, -1, 0][k], s2 = [0, 1, 0, -1][k], x = _cW.x * c + _cU.x * s2, y = _cW.y * c + _cU.y * s2, z = _cW.z * c + _cU.z * s2; P.setXYZ(i * 4 + k, K.p[i].x + x * r, K.p[i].y + y * r, K.p[i].z + z * r); N.setXYZ(i * 4 + k, x, y, z); }
  }
  P.needsUpdate = N.needsUpdate = true;
}
/* Rastro da prancha: fita de espuma presa na água. A água quase não anda com a onda, então o risco fica parado no mar
   e sobe a parede sozinho quando a onda passa por ele, como de verdade. */
const RASTRO = { n: 44, q: [], acc: 0 };
{
  const n = RASTRO.n, g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3 * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 3 * 2), 2)); g.setAttribute('al', new THREE.BufferAttribute(new Float32Array(n * 3), 1));
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uEsp: { value: texEspuma }, uUnder: waterU.uUnder, uZenith: skyU.uZenith, uHorizon: skyU.uHorizon, uSunColor: skyU.uSunColor },
    vertexShader: 'attribute float al; varying float vA; varying vec2 vU; void main(){ vA=al; vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_Position.z-=0.0006*gl_Position.w; }',
    fragmentShader: 'uniform sampler2D uEsp; uniform float uUnder; uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunColor; varying float vA; varying vec2 vU; void main(){ if(uUnder>0.5) discard; float b=1.0-abs(vU.x), r=texture2D(uEsp,vec2(vU.x*0.16,vU.y*0.22)).r*0.6+texture2D(uEsp,vec2(vU.x*0.37+0.3,vU.y*0.5)).r*0.4; b=1.0-abs(vU.x); float w1=texture2D(uEsp,vec2(vU.y*0.11,0.3)).b*0.55, torto=(texture2D(uEsp,vec2(0.7,vU.y*0.07)).g-0.4)*0.7*(1.0-vA), fio=smoothstep(0.5,0.0,abs(abs(vU.x+torto)-0.5-0.2*w1)); float c=vA*(0.46+0.42*fio*vA); float a=smoothstep(1.0-c,1.45-c*0.75,r+0.10)*smoothstep(0.0,0.45,b); gl_FragColor=vec4((uZenith*0.62+uHorizon*0.5+vec3(0.18,0.19,0.21))*0.98+uSunColor*0.08,min(a*1.1,0.72)); }' });
  RASTRO.m = new THREE.Mesh(g, m); RASTRO.m.frustumCulled = false; RASTRO.m.visible = false; RASTRO.m.renderOrder = 3; scene.add(RASTRO.m);
}
function rastroUpdate(dt) {
  const R = RASTRO, liga = started && S.mode === 'ride' && !REPLAY.on, sp = Math.hypot(S.vx, S.vz + C * 0.5);
  if (liga) { R.acc += dt; const u = R.q[0]; if (!u || Math.hypot(S.pos.x - u.x, S.pos.z - u.z) > 0.42) { const L = (FORMAS[board.userData.tipo] || FORMAS.short).L * 0.36, fx = Math.sin(S.heading), fz = Math.cos(S.heading); const d = u ? Math.hypot(S.pos.x - u.x, S.pos.z - u.z) : 0; if (d > 6) R.q.length = 0; R.q.unshift({ x: S.pos.x - fx * L, z: S.pos.z - fz * L, dx: fz, dz: -fx, t: 0, s: u ? u.s + d : 0, f: clamp(sp / 9, 0.3, 1) * (1 + 0.7 * Math.min(1, Math.abs(S.av || 0) / 2)) }); if (R.q.length > R.n) R.q.pop(); } }
  while (R.q.length && R.q[R.q.length - 1].t > 1.9) R.q.pop();
  R.m.visible = R.q.length > 2 && !REPLAY.on; for (const q of R.q) q.t += dt; if (!R.m.visible) return;
  const P = R.m.geometry.attributes.position, U = R.m.geometry.attributes.uv, A = R.m.geometry.attributes.al;
  for (let i = 0; i < R.n; i++) {
    const q = R.q[Math.min(i, R.q.length - 1)], w = 0.08 + 0.48 * Math.sqrt(q.t) * q.f, vive = i < R.q.length ? clamp(1.1 - q.t / 1.6, 0, 1) * smooth(1, 0.55, i / R.n) * q.f * smooth(0, 0.06, q.t + 0.03) : 0;
    for (let k = 0; k < 3; k++) { const s2 = k - 1, x = q.x + q.dx * w * s2, z = q.z + q.dz * w * s2, j = i * 3 + k; P.setXYZ(j, x, waterH(x, z) + 0.025, z); U.setXY(j, s2, q.s); A.setX(j, vive); }
  }
  P.needsUpdate = U.needsUpdate = A.needsUpdate = true;
}
function ajustaMergulho() {
  const d = waterU.uUnder.value > 0.5; uDentro.value = d ? 1 : 0; mergulho.visible = d;
  if (d) { mergulho.position.copy(camera.position); uCorAgua.value.copy(waterU.uDeep.value).lerp(waterU.uShallow.value, 0.32); if (!eraDentro) { fogFora.c.copy(scene.fog.color); fogFora.n = scene.fog.near; fogFora.f = scene.fog.far; } scene.fog.color.copy(uCorAgua.value); scene.fog.near = 0.5; scene.fog.far = 15; }
  else if (eraDentro) { scene.fog.color.copy(fogFora.c); scene.fog.near = fogFora.n; scene.fog.far = fogFora.f; dropsT = Math.max(dropsT, 1.8); }
  eraDentro = d;
}
// o sol só brilha na lente se nada estiver na frente: a parede da onda, o lábio ou o morro
let solLivre = 1;
function solTapado() {
  const d = skyU.uSunDir.value, c = camera.position;
  for (let i = 0, t = 0.8; i < 13; i++, t *= 1.45) { const x = c.x + d.x * t, y = c.y + d.y * t, z = c.z + d.z * t; if (y > 40) break; if (waterH(x, z) > y || terrainH(x, z) > y) return true; const l = lipAt(x, z); if (l && y > l.lo && y < l.hi) return true; }
  return false;
}
function renderFrame(dt) {
  { const p = 0.45, cx = clamp(camera.position.x, -BH, BH); waterU.uCam.value.set(Math.round(cx / p) * p, 0); }
  waterU.uUnder.value = camera.position.y < waterH(camera.position.x, camera.position.z) ? 1 : 0; ajustaMergulho();
  sprayU.uScale.value = renderer.domElement.height * 0.5 / Math.tan(camera.fov * Math.PI / 360);
  const q = QUAL[CFG.quality];
  const usePost = composer && q.post && (CFG.bloom || CFG.flare || CFG.rays || CFG.grain || CFG.drops);
  if (!usePost) { renderer.render(scene, camera); return; }
  const u = gradePass.uniforms;
  bloomPass.enabled = CFG.bloom;
  bloomPass.strength = CFG.quality === 'ultra' ? 0.45 : 0.35;
  u.uTime.value = clock;
  _sv.copy(camera.position).addScaledVector(skyU.uSunDir.value, 1500).project(camera);
  const inFront = camera.getWorldDirection(new V3()).dot(skyU.uSunDir.value) > 0;
  const edge = Math.max(Math.abs(_sv.x), Math.abs(_sv.y));
  u.uSun.value.set(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5);
  u.uSunVis.value = (inFront ? (1 - smooth(1.0, 1.6, edge)) * smooth(-0.02, 0.06, skyU.uSunDir.value.y) : 0) * (1 - 0.85 * ENV.cloud);
  solLivre = lerp(solLivre, u.uSunVis.value > 0 && solTapado() ? 0 : 1, 1 - Math.exp(-12 * Math.max(dt || 0, 0))); u.uSunVis.value *= solLivre;
  u.uTint.value.copy(skyU.uSunColor.value);
  u.uFlare.value = CFG.flare && !ODD.cursed ? (presetKey === 'dusk' ? 1 : 0.6) : 0;
  u.uRays.value = CFG.rays && CFG.quality !== 'medio' ? 1 : 0;
  u.uGrain.value = CFG.grain ? 1 : 0;
  dropsT = Math.max(0, dropsT - dt * 0.35);
  u.uDrops.value = CFG.drops ? smooth(0, 0.5, dropsT) : 0;
  composer.render(dt);
}

/* Chuva: riscos caindo numa caixa em volta da câmera, inclinados pelo vento */
const RAIN_N = 1600;
const rainPos = new Float32Array(RAIN_N * 6), rainD = new Float32Array(RAIN_N * 3);
for (let i = 0; i < RAIN_N; i++) { rainD[i * 3] = rs(30); rainD[i * 3 + 1] = Math.random() * 26; rainD[i * 3 + 2] = rs(30); }
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: 0xdde6ee, transparent: true, opacity: 0, depthWrite: false });
const rain = new THREE.LineSegments(rainGeo, rainMat); rain.frustumCulled = false; rain.renderOrder = 7; rain.visible = false; scene.add(rain);
function updateRain(dt) {
  const r = ENV.rain; rain.visible = r > 0.01; if (!rain.visible) return;
  rainMat.opacity = 0.32 * r;
  const n = Math.floor(RAIN_N * r * Math.min(1, sprayMul())), cp = camera.position;
  const vx = 0, vy = -11, vz = ENV.wz * 0.6;
  for (let i = 0; i < RAIN_N; i++) {
    const j = i * 6;
    if (i >= n) { rainPos[j + 1] = rainPos[j + 4] = -999; continue; }
    const d = i * 3;
    rainD[d + 1] += vy * dt; if (rainD[d + 1] < 0) rainD[d + 1] += 26;
    rainD[d + 2] += vz * dt; if (rainD[d + 2] > 30) rainD[d + 2] -= 60; if (rainD[d + 2] < -30) rainD[d + 2] += 60;
    const x = cp.x + rainD[d], y = cp.y - 9 + rainD[d + 1], z = cp.z + rainD[d + 2];
    rainPos[j] = x; rainPos[j + 1] = y; rainPos[j + 2] = z;
    rainPos[j + 3] = x - vx * 0.045; rainPos[j + 4] = y - vy * 0.045; rainPos[j + 5] = z - vz * 0.045;
  }
  rainGeo.attributes.position.needsUpdate = true;
}

/* Névoa da arrebentação */
const mistTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const g = cv.getContext('2d');
  for (let i = 0; i < 30; i++) { const x = 20 + Math.random() * 216, y = 40 + Math.random() * 60, r = 20 + Math.random() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); }
  return new THREE.CanvasTexture(cv);
})();
const mists = [];
for (let i = 0; i < 44; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0 }));
  s.scale.set(50 + Math.random() * 40, 10 + Math.random() * 6, 1);
  s.userData = { x: -BH + Math.random() * 2 * BH, z: 20 + Math.random() * 130, sp: 0.4 + Math.random() * 0.8, y: 2 + Math.random() * 3 };
  s.renderOrder = 4; scene.add(s); mists.push(s);
}
function updateMist(dt) {
  const tint = skyU.uSunColor.value;
  for (const s of mists) {
    const u = s.userData; s.visible = CFG.mist;
    if (!CFG.mist) continue;
    u.x += u.sp * dt; if (u.x > BH + 10) u.x = -BH - 10;
    let crash = 0;
    for (const w of W) { const a = brokenAge(w, u.x); if (a > 0 && a < 6) crash += (1 - smooth(1, 6, a)) * smooth(30, 0, Math.abs(w.zc - u.z)) * Math.min(w.mult, 2); }
    s.position.set(u.x, u.y + crash * 1.5, u.z);
    s.material.opacity = lerp(s.material.opacity, clamp(0.12 + crash * 0.5, 0, 0.75), 1 - Math.exp(-2 * dt));
    s.material.color.copy(tint).lerp(new THREE.Color(1, 1, 1), 0.6);
  }
}

/* ---------- Ajustes: gráficos e ondas ---------- */
function setShadowSize(sz) {
  const on = sz > 0;
  if (renderer.shadowMap.enabled !== on) {
    renderer.shadowMap.enabled = on;
    scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); });
  }
  if (on && sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
}
let builtWater = '';
/* Resolução que se ajusta sozinha: se os quadros atrasam, desenha menos pontos; se sobra tempo, volta devagar.
   No limite de baixo, e com o ajuste automático ligado, desce também o nível de qualidade. */
const RES = { k: 1, m: 16, lento: 0, folga: 0, espera: 3 };
// jogo antigo (versão 1.4): outra página. Na cópia de teste abre num quadro por cima e este aqui fica parado
let pausado = false;
function abreAntigo() {
  if (!window.COPIA_TESTE) { started = false; location.href = 'antigo/index.html'; return; }   // started: sem o aviso de "sair do site?"
  pausado = true; try { audio.ctx.suspend(); } catch (e) { }
  if (document.pointerLockElement) document.exitPointerLock();
  const f = document.createElement('iframe'); f.id = 'quadroAntigo'; f.src = 'antigo/index.html#quadro'; f.allow = 'autoplay; fullscreen; pointer-lock'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99;background:#0f2230'; document.body.appendChild(f); f.addEventListener('load', () => f.focus());
}
addEventListener('message', e => { if (e.data !== 'mare-novo') return; const f = document.getElementById('quadroAntigo'); if (!f) return; f.remove(); pausado = false; last = performance.now(); try { audio.ctx.resume(); } catch (x) { } requestAnimationFrame(frame); });
for (const b of document.querySelectorAll('.troca')) b.addEventListener('click', abreAntigo);
function ajustaRes(ms) {
  if (CFG.autoRes === false || !started || document.hidden || ms > 250 || REPLAY.on) return;
  RES.m += (Math.min(ms, 80) - RES.m) * 0.06; const s = ms / 1000; if ((RES.espera -= s) > 0) return;
  if (RES.m > 23) { RES.lento += s; RES.folga = 0; } else { RES.lento = 0; RES.folga = RES.m < 17.6 ? RES.folga + s : 0; }
  if (RES.lento > 1.2) {
    RES.lento = 0; RES.espera = 1.2;
    if (RES.k > 0.62) { RES.k = Math.max(0.6, RES.k * (RES.m > 34 ? 0.78 : 0.88)); RES.teto = RES.k * 1.12; applyQuality(); }
    else { const ns = Object.keys(QUAL), i = ns.indexOf(CFG.quality); if (i > 0) { CFG.quality = ns[i - 1]; RES.k = 0.85; RES.teto = 1; RES.espera = 4; saveCfg(); applyQuality(); syncSettingsUI(); pop('Qualidade ' + QUAL[CFG.quality].label, 'para o jogo rodar liso'); } }
  } else if (RES.folga > 12 && RES.k < Math.min(1, RES.teto || 1) - 0.01) { RES.folga = 0; RES.k = Math.min(1, RES.teto || 1, RES.k + 0.06); applyQuality(); }
}
function applyQuality() {
  const q = QUAL[CFG.quality] || QUAL.alto;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pr) * RES.k);
  setShadowSize(q.shadow);
  const key = q.water.join('x');
  if (key !== builtWater) { water.geometry.dispose(); water.geometry = makeWaterGeo(q.water); builtWater = key; }
  waterU.uSparkle.value = q.sparkle;
  resize();
}
function waveLabel() {
  // altura que a onda tem DE VERDADE ao quebrar: a que quebra muito longe ainda não empinou tudo (mesma conta do waveAt)
  const c = waveCfg(true), B = BEACHES[c.beach] || BEACHES.farol, mult = Math.min(c.ws, B.max) * B.mult;
  const real = m => { const zb = clamp(125 + 28 * m + B.zAdd, 90, B.zMax), sh = clamp((Z0 - 80 - zb) / 110 + B.shB + clamp(0.1 * (m - 1), 0, 0.6), 0, 1); return 3.7 * m * (1.3 + 2.4 * sh * sh) / 3.7 * Math.min(1, (Z0 - zb) / 50); };
  const f = v => v.toFixed(1).replace('.', ',');
  return B.name + ' · ≈ ' + f(real(mult)) + ' m · séries até ' + f(real(mult * 1.66)) + ' m';
}
function syncSettingsUI() {
  const locked = !NET.isHost && !!NET.hostCfg;
  $('hostNote').hidden = !locked; $('waveSize').disabled = locked;
  document.querySelectorAll('[data-type]').forEach(b => { b.disabled = locked; });
  const cfgNow = waveCfg(true), Bn = BEACHES[cfgNow.beach] || BEACHES.farol;
  document.querySelectorAll('[data-beach]').forEach(b => { b.disabled = locked; b.setAttribute('aria-pressed', String(b.dataset.beach === cfgNow.beach)); });
  $('waveSize').max = String(Bn.max);
  document.querySelectorAll('[data-type]').forEach(b => { b.hidden = !!(Bn.types && !Bn.types.includes(b.dataset.type)); });
  document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.q === CFG.quality)));
  document.querySelectorAll('[data-type]').forEach(b => b.setAttribute('aria-pressed', String(!!CFG.types[b.dataset.type])));
  const wsShow = Math.min(cfgNow.ws, Bn.max); $('waveSize').value = wsShow; $('waveVal').textContent = wsShow.toFixed(1).replace('.', ',') + '×'; $('waveInfo').textContent = waveLabel();
  for (const k of ['bloom', 'flare', 'rays', 'grain', 'drops', 'mist', 'shake', 'weather']) $('fx-' + k).checked = !!CFG[k];
  $('postNote').hidden = !!(QUAL[CFG.quality].post && composer);
  $('postNote').textContent = composer ? 'No gráfico Baixo os efeitos de câmera ficam desligados.' : 'Os efeitos de câmera não carregaram neste aparelho.';
}
function openSettings(open) {
  const p = $('settings'); p.hidden = open === undefined ? !p.hidden : !open;
  if (!p.hidden) { syncSettingsUI(); if (document.pointerLockElement) document.exitPointerLock(); }
}
document.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { CFG.quality = b.dataset.q; saveCfg(); applyQuality(); syncSettingsUI(); }));
{
  const box = $('typeChips');
  for (const k of TYPE_KEYS) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.type = k;
    b.innerHTML = '<b>' + WTYPES[k].name + '</b><span>' + WTYPES[k].desc + '</span>';
    b.addEventListener('click', () => {
      const on = TYPE_KEYS.filter(t => CFG.types[t]);
      if (CFG.types[k] && on.length === 1) return;          // pelo menos um tipo
      CFG.types[k] = !CFG.types[k]; saveCfg(); syncSettingsUI();
    });
    box.appendChild(b);
  }
}
{
  const box = $('beachChips');
  for (const k of BEACH_KEYS) {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.beach = k;
    const t = document.createElement('b'); t.textContent = BEACHES[k].name; const d = document.createElement('span'); d.textContent = BEACHES[k].desc + ' · até ' + String(BEACHES[k].max).replace('.', ',') + '×';
    b.append(t, d);
    b.addEventListener('click', () => { CFG.beach = k; CFG.waveSize = Math.min(CFG.waveSize, BEACHES[k].max); saveCfg(); syncSettingsUI(); });
    box.appendChild(b);
  }
}
$('waveSize').addEventListener('input', e => { CFG.waveSize = +e.target.value; saveCfg(); syncSettingsUI(); });
for (const k of ['bloom', 'flare', 'rays', 'grain', 'drops', 'mist', 'shake', 'weather']) $('fx-' + k).addEventListener('change', e => { CFG[k] = e.target.checked; saveCfg(); });
$('bSet').addEventListener('click', () => openSettings());
$('bMp').addEventListener('click', () => mpOpen());
$('bBoard').addEventListener('click', () => boardOpen());
$('boardClose').addEventListener('click', () => boardOpen(false));
$('mpClose').addEventListener('click', () => mpOpen(false));
$('setClose').addEventListener('click', () => openSettings(false));
$('setReset').addEventListener('click', () => { Object.assign(CFG, { quality: IS_TOUCH ? 'medio' : 'alto', beach: 'farol', waveSize: 1, bloom: true, flare: true, rays: true, grain: true, drops: true, mist: true, shake: true, weather: true }); for (const k of TYPE_KEYS) CFG.types[k] = true; saveCfg(); applyQuality(); syncSettingsUI(); });

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) {
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
    const pr = renderer.getPixelRatio(); gradePass.uniforms.uRes.value.set(w * pr, h * pr);
  }
}
addEventListener('resize', resize); applyQuality();

$('bFull').addEventListener('click', () => goFullscreen(!document.fullscreenElement));
$('go').addEventListener('click', () => {
  if (!IS_TOUCH) goFullscreen(true);                           // entra em tela cheia (e trava o Ctrl+W) ao começar
  started = true; $('start').hidden = true; $('app').classList.remove('intro'); startAudio();
  camera.position.set(0, 3.5, -30);
  enterWalk();
  setHint('Sua prancha está na areia, marcada pela seta amarela');
  if ((MP.prefill || MP.prefillPub) && !$('bMp').hidden) mpOpen(true); else if (AULA_NOVATO) aulaAbre(true);   // primeira vez: começa pela aula
  canvas.focus && canvas.focus();
});
/* ---------- Multiplayer online ----------
   Usa a "room" do artefato: todo mundo que está com o Maré Dourada aberto agora fica na mesma praia, pela internet
   (sem VPN, sem rede local). Cada jogador publica o próprio estado na "presença" ~15 vezes por segundo (posição,
   rotação, juntas do boneco, prancha, placar); quem entra depois recebe o estado de todos na hora.
   O MAR É O MESMO PARA TODOS sem mandar uma onda sequer pela rede: as ondas já são uma conta que só depende do
   tempo T e do número n de cada onda. Então basta todos usarem o mesmo relógio (o do anfitrião, corrigido aos
   poucos) e as mesmas regras de ondas (tamanho e tipos do anfitrião, que é quem entrou primeiro). */
const SEA_PERIOD = P * 420 * 16;           // múltiplo do período das ondas e da maré (420 s): ~30 h
let tShift = 0;                            // só para testes
const NET = { muted: new Set(), chat: null, room: null, user: null, on: false, joinedAt: Date.now(), clockOff: 0, offSamples: [], hostPeer: null, hostCfg: null,
  avatars: new Map(), lastSend: 0, ev: null, evN: 0, names: {}, seenEv: {}, isHost: true, count: 1 };
function seaTime() { return ((((Date.now() + NET.clockOff) / 1000 + tShift) % SEA_PERIOD) + SEA_PERIOD) % SEA_PERIOD; }
function waveCfg(real) {
  if (ODD.cursed) return ODD.cfg || (ODD.cfg = { ws: 0.5, types: Object.fromEntries(TYPE_KEYS.map(k => [k, k === 'cheia'])), beach: 'baia' });
  if (!NET.isHost && NET.hostCfg && !MODS.ownWaves) return NET.hostCfg;
  if (TUT.on && !NET.room && !real) return TUT.cfg;   // na aula o mar é médio; as ondas escolhidas nos Ajustes voltam no fim
  return { ws: CFG.waveSize, types: CFG.types, beach: CFG.beach };
}
const PEER_COLS = [[0x2fd0bc, 0xfdf6e8], [0x3d6fb6, 0xffd166], [0xe8506e, 0xfdf6e8], [0x8a5cf6, 0x2fd0bc], [0xffd166, 0x23394a], [0x3fa34d, 0xffd166], [0xff9f1c, 0x23394a], [0x2b2d42, 0xff7a59]];
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function nameTag(text) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  spr.scale.set(1.6, 0.4, 1); spr.renderOrder = 6;
  spr.userData.draw = (t, sub) => {
    g.clearRect(0, 0, 256, 64);
    g.font = '700 26px Barlow, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.min(250, g.measureText(t).width + 28);
    g.fillStyle = 'rgba(15,34,48,0.68)'; g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 4, w, 36, 18) : g.rect(128 - w / 2, 4, w, 36); g.fill();
    g.fillStyle = '#fbf6ec'; g.fillText(t, 128, 23);
    if (sub) { g.font = '700 17px Barlow, "Segoe UI", sans-serif'; g.fillStyle = '#ffd166'; g.fillText(sub, 128, 54); }
    tex.needsUpdate = true;
  };
  spr.userData.draw(text, '');
  return spr;
}
function makeAvatar(peer) {
  const cols = PEER_COLS[hashStr(peer) % PEER_COLS.length];
  const h = makeChar(cols[0], cols[1], { vis: VISUAIS[(hashStr(peer) >>> 5) % VISUAIS.length], leve: true }), b = makeBoard(), tag = nameTag('Surfista');
  scene.add(h); scene.add(b); scene.add(tag);
  const av = { h, b, tag, J: h.userData.J, tgt: null, fresh: true, name: '', sub: '', seen: 0, vel: new V3() };
  NET.avatars.set(peer, av);
  return av;
}
function dropAvatar(peer) {
  const av = NET.avatars.get(peer); if (!av) return;
  scene.remove(av.h); scene.remove(av.b); scene.remove(av.tag);
  av.tag.material.map.dispose(); av.tag.material.dispose();
  NET.avatars.delete(peer);
}
const MODE_TXT = { skim: 'no skim', walk: 'na areia', paddle: 'remando', ride: 'surfando', air: 'no ar', wipe: 'tomou vaca' };
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const _np = new V3(), _nq = new THREE.Quaternion();
function netSend() {
  if (!NET.room) return;
  hero.updateMatrixWorld(true); board.updateMatrixWorld(true);
  hero.getWorldPosition(_np); hero.getWorldQuaternion(_nq);
  const hp = [r2(_np.x), r2(_np.y), r2(_np.z)], hq = [r3(_nq.x), r3(_nq.y), r3(_nq.z), r3(_nq.w)];
  board.getWorldPosition(_np); board.getWorldQuaternion(_nq);
  const bp = [r2(_np.x), r2(_np.y), r2(_np.z)], bq = [r3(_nq.x), r3(_nq.y), r3(_nq.z), r3(_nq.w)];
  const j = []; for (const jt of JL()) { const q = jt.quaternion; j.push(r3(q.x), r3(q.y), r3(q.z), r3(q.w)); }
  const pr = {
    v: 1, gv: GAME_VERSION, bd: CFG.board, pt: CFG.paint, vi: CFG.visual, ro: CFG.roupa, pe: r2(hero.userData.ch.pe), mo: r2(hero.userData.ch.molhado), nm: NET.nick || '', ts: Date.now(), ja: NET.joinedAt, m: S.mode, hp, hq, bp, bq, j, hy: r3(J.hips.position.y),
    vx: r2(S.vx || 0), vz: r2(S.vz || 0),
    sc: [Math.round(S.total), Math.round(S.best), Math.round(S.ride ? S.ride.pts : 0)],
    cfg: { ws: CFG.waveSize, bc: CFG.beach, ty: TYPE_KEYS.filter(k => CFG.types[k]).join(',') },
    ev: NET.ev, cm: NET.chat, vo: VOICE.on ? 1 : 0, tk: VOICE.talking ? 1 : 0, md: modsOn() ? 1 : 0
  };
  NET.room.presence(pr).catch(() => { });
}
// eventos (vaca, tubo, aéreo…) viajam na presença: qualquer pessoa na sala pode mandar presença, sem permissão extra
function netEvent(text, sub, bad) {
  NET.evN++; NET.ev = { i: NET.evN, t: String(text).slice(0, 40), s: String(sub || '').slice(0, 60), b: !!bad };
}
function feed(html, chat) {
  const box = $('feed'); if (!box) return;
  const d = document.createElement('div'); d.className = 'fd' + (chat ? ' chat' : ''); d.textContent = html;
  box.appendChild(d); setTimeout(() => d.remove(), chat ? 10000 : 6000);
  while (box.children.length > 6) box.firstChild.remove();
}
async function resolveNames(peers) {
  if (!NET.user || !NET.user.profiles) return;
  const ids = peers.map(p => p.by).filter(b => b && !(b in NET.names));
  if (!ids.length) return;
  try { const ps = await NET.user.profiles(ids); for (const id of ids) NET.names[id] = (ps && ps[id] && ps[id].name) || ''; } catch (e) { for (const id of ids) NET.names[id] = ''; }
}
function peerName(p) { return (p.by && NET.names[p.by]) || cleanNick(p.presence && p.presence.nm) || ('Surfista ' + p.peer.slice(-3).toUpperCase()); }
function onRoomPeers(ch) {
  const peers = ch.peers;
  resolveNames(peers);
  // anfitrião = quem entrou primeiro (empate: menor rótulo). Todos chegam na mesma resposta sem conversar.
  let host = null;
  for (const p of peers) {
    const ja = p.presence && typeof p.presence.ja === 'number' ? p.presence.ja : (p.isMe && p.sameTab ? NET.joinedAt : null);
    if (ja === null) continue;
    if (!host || ja < host.ja || (ja === host.ja && p.peer < host.peer)) host = { ja, peer: p.peer, p };
  }
  const me = peers.find(p => p.isMe && p.sameTab);
  NET.isHost = !host || (me && host.peer === me.peer);
  NET.hostPeer = host ? host.peer : null;
  NET.count = peers.filter(p => p.kind === 'viewer').length || 1;
  for (const p of peers) {
    if (p.sameTab || p.kind !== 'viewer') continue;
    const pr = p.presence; if (!pr || pr.v !== 1 || !Array.isArray(pr.hp)) continue;
    const av = NET.avatars.get(p.peer) || makeAvatar(p.peer);
    av.tgt = pr; av.seen = performance.now(); av.name = peerName(p);
    // avisos e chat: o que já estava na presença quando você viu a pessoa pela primeira vez não repete; tudo que vier
    // depois aparece (antes a PRIMEIRA mensagem e a primeira manobra de cada um eram puladas)
    const ei = pr.ev && typeof pr.ev.i === 'number' ? pr.ev.i : 0;
    if (NET.seenEv[p.peer] === undefined) NET.seenEv[p.peer] = ei;
    else if (ei !== NET.seenEv[p.peer]) { NET.seenEv[p.peer] = ei; if (pr.ev) feed(av.name + ': ' + cleanMsg(pr.ev.t) + (pr.ev.s ? ' · ' + cleanMsg(pr.ev.s) : '')); }
    const ci = pr.cm && typeof pr.cm.i === 'number' ? pr.cm.i : 0;
    if (CHAT.seen[p.peer] === undefined) CHAT.seen[p.peer] = ci;
    else if (ci !== CHAT.seen[p.peer]) { CHAT.seen[p.peer] = ci; const t = cleanMsg(pr.cm && pr.cm.t); if (t && !NET.muted.has(p.peer) && chatDaquiVale()) feed(av.name + ': ' + t, true); }
    // relógio do mar: amostra do anfitrião (o atraso da rede só faz subestimar, então vale a maior das amostras recentes)
    // só vale uma mensagem NOVA do anfitrião (está em ch.updated): a cópia guardada que chega quando você entra
    // pode ser de segundos atrás (aba dele parada) e atrasaria o mar
    if (!NET.isHost && p.peer === NET.hostPeer && typeof pr.ts === 'number' && ch.updated.includes(p) && Math.abs(pr.ts - (NET.lastHostTs || 0)) > 1) {
      NET.lastHostTs = pr.ts;
      NET.offSamples.push(pr.ts - Date.now()); if (NET.offSamples.length > 40) NET.offSamples.shift();
    }
    if (!NET.isHost && p.peer === NET.hostPeer) {
      const cfgTy = typeof (pr.cfg && pr.cfg.ty) === 'string' ? pr.cfg.ty.split(',') : null;
      if (cfgTy) {
        const types = {}; for (const k of TYPE_KEYS) types[k] = cfgTy.includes(k);
        const hc = { ws: clamp(+pr.cfg.ws || 1, 0.5, 5), types, beach: BEACHES[pr.cfg.bc] ? pr.cfg.bc : 'farol' };
        // as ondas guardam as regras do momento em que nasceram: as que já estavam no mar com as SUAS regras ficavam
        // diferentes das do anfitrião por ~1 minuto (mais, se ele mexesse nos ajustes). Agora elas são refeitas.
        const key = JSON.stringify(hc);
        if (key !== NET.hostCfgKey) { NET.hostCfgKey = key; WCACHE.clear(); }
        NET.hostCfg = hc; if (!$('settings').hidden) syncSettingsUI();
      }
    }
  }
  for (const p of peers) {
    if (p.sameTab || p.kind !== 'viewer' || !p.presence || p.presence.v !== 1) continue;
    const gv = p.presence.gv || 'antiga';
    if (gv !== GAME_VERSION) versionWarn(peerName(p), gv, p.peer === NET.hostPeer);
  }
  for (const p of ch.left) { dropAvatar(p.peer); delete NET.seenEv[p.peer]; }
  if (NET.isHost) { NET.offSamples.length = 0; }
  if (MP.kind === 'peer') voiceSync();
  renderPlayers(peers);
}
const VWARNED = {};
function versionWarn(name, gv, isHost) {
  const k = name + '|' + gv; if (VWARNED[k]) return; VWARNED[k] = true;
  const cmp = (x0, y0) => { const x = String(x0).split('.').map(Number), y = String(y0).split('.').map(Number); for (let j = 0; j < 3; j++) { if ((x[j] || 0) !== (y[j] || 0)) return (x[j] || 0) > (y[j] || 0) ? 1 : -1; } return 0; };
  const older = gv === 'antiga' || cmp(gv, GAME_VERSION) < 0;
  const box = document.createElement('div');
  box.textContent = (older
    ? name + ' está na versão ' + gv + ' (você: ' + GAME_VERSION + '). As ondas dele ficam diferentes: ele precisa atualizar (Ctrl+F5 no site, ou baixar o app novo).'
    : name + ' está numa versão mais nova (' + gv + '). As suas ondas ficam diferentes: atualize (Ctrl+F5 no site, ou baixe o app novo).');
  box.style.cssText = 'position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:60;max-width:min(92vw,560px);' +
    'padding:10px 16px;border-radius:14px;background:#ffd166;color:#0f2230;font:700 13px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);text-align:center';
  document.body.appendChild(box); setTimeout(() => box.remove(), 15000);
  feed('Versões diferentes: ' + name + ' ' + gv + ' · você ' + GAME_VERSION);
}
function renderPlayers(peers) {
  NET.lastPeers = peers;
  if (NET.rpT) return;
  NET.rpT = setTimeout(() => { NET.rpT = 0; drawPlayers(NET.lastPeers); }, 250);
}
function drawPlayers(peers) {
  const box = $('players'); if (!box || !peers) return;
  const rows = peers.filter(p => p.kind === 'viewer').map(p => {
    const pr = p.presence || {}; const sc = Array.isArray(pr.sc) ? pr.sc : [0, 0, 0];
    const me = p.isMe && p.sameTab;
    return { name: me ? 'Você' : peerName(p), total: me ? S.total : (+sc[0] || 0), mode: me ? S.mode : pr.m, me, host: p.peer === NET.hostPeer };
  }).sort((a, b) => b.total - a.total).slice(0, 8);
  if (ODD.ghostUntil > performance.now() && rows.length >= 2) rows.push({ name: 'Surfista 0', total: 0, mode: '_g', me: false, host: false });
  box.hidden = rows.length < 2;
  if (NET.on) setNet((NET.via === 'peer' && MP.code ? (MP.kind === 'pub' ? 'Sala pública ' : 'Sala ') + MP.code : 'Online') + ' · ' + rows.length + (rows.length === 1 ? ' surfista na praia' : ' surfistas na praia'), 'on');
  if (!$('mp').hidden && (MP.state === 'in' || NET.via === 'claude')) mpRender();
  box.textContent = '';
  const h = document.createElement('div'); h.className = 'ph'; h.textContent = 'Na praia agora · ' + rows.length; box.appendChild(h);
  for (const r of rows) {
    const d = document.createElement('div'); d.className = 'pr' + (r.me ? ' me' : '');
    const n = document.createElement('span'); n.textContent = (r.host ? '★ ' : '') + r.name; d.appendChild(n);
    const m = document.createElement('span'); m.className = 'pm'; m.textContent = (r.mode === '_g' ? 'afogado' : MODE_TXT[r.mode] || '') + ' · ' + fmt(r.total); d.appendChild(m);
    box.appendChild(d);
  }
}
const _aq = new THREE.Quaternion(), _ap = new V3(), _ap2 = new V3();
function updateNet(dt) {
  if (!NET.room) return;
  // corrige o relógio devagar (no máximo 60 ms por segundo) para o mar nunca pular; diferença grande só na entrada
  if (!NET.isHost && NET.offSamples.length >= 3) {
    const target = Math.max(...NET.offSamples);
    const diff = target - NET.clockOff;
    if (Math.abs(diff) > 3000 && !NET.synced) NET.clockOff = target;
    else NET.clockOff += clamp(diff, -60 * dt, 60 * dt);
    NET.synced = true;
  }
  const now = performance.now();
  if (now - NET.lastSend > 66) { NET.lastSend = now; netSend(); }
  for (const [peer, av] of NET.avatars) {
    if (now - av.seen > 15000) { dropAvatar(peer); continue; }
    const t = av.tgt; if (!t) continue;
    const k = av.fresh ? 1 : 1 - Math.exp(-14 * dt);
    _ap.set(t.hp[0], t.hp[1], t.hp[2]);
    if (av.h.position.distanceToSquared(_ap) > 400) av.h.position.copy(_ap); else av.h.position.lerp(_ap, k);
    if (Array.isArray(t.hq)) { _aq.set(t.hq[0], t.hq[1], t.hq[2], t.hq[3]).normalize(); av.h.quaternion.slerp(_aq, k); }
    if (Array.isArray(t.bp)) { _ap.set(t.bp[0], t.bp[1], t.bp[2]); if (av.b.position.distanceToSquared(_ap) > 400) av.b.position.copy(_ap); else av.b.position.lerp(_ap, k); }
    if (Array.isArray(t.bq)) { _aq.set(t.bq[0], t.bq[1], t.bq[2], t.bq[3]).normalize(); av.b.quaternion.slerp(_aq, k); }
    const JLs = [av.J.hips, av.J.spine, av.J.head, av.J.shL, av.J.elL, av.J.shR, av.J.elR, av.J.hipL, av.J.knL, av.J.hipR, av.J.knR];
    if (Array.isArray(t.j) && t.j.length === JLs.length * 4) JLs.forEach((jt, i) => { _aq.set(t.j[i * 4], t.j[i * 4 + 1], t.j[i * 4 + 2], t.j[i * 4 + 3]); if (_aq.lengthSq() > 0.5) jt.quaternion.slerp(_aq.normalize(), k); });
    const look = (BOARDS[t.bd] ? t.bd : 'short') + '|' + (PAINTS.some(p => p.k === t.pt) ? t.pt : 'classica');
    if (VISUAIS[t.vi] && ROUPAS[t.ro]) vesteChar(av.h, VISUAIS[t.vi], ROUPAS[t.ro].c, true);
    { const c = av.h.userData.ch; c.pe = clamp(typeof t.pe === 'number' ? t.pe : 1, 0, 1); c.molhado = clamp(typeof t.mo === 'number' ? t.mo : 0, 0, 1); }
    if (av.b.userData.look !== look) applyBoardLook(av.b, look.split('|')[0], look.split('|')[1]);
    if (typeof t.hy === 'number') av.J.hips.position.y = lerp(av.J.hips.position.y, clamp(t.hy, 0.2, 1.2), k);
    av.fresh = false;
    // nome em cima da cabeça, com o que a pessoa está fazendo
    av.J.head.getWorldPosition(_ap);
    av.tag.position.set(_ap.x, Math.max(_ap.y, waterH(_ap.x, _ap.z)) + 0.75, _ap.z);
    const sub = (t.m === 'ride' || t.m === 'air' ? (MODE_TXT[t.m] + (Array.isArray(t.sc) && t.sc[2] ? ' · ' + fmt(t.sc[2]) : '')) : (MODE_TXT[t.m] || '')) + (t.tk ? ' · falando' : '') + (t.md ? ' · mod' : '');
    const au = VOICE.audios.get(peer); if (au) { au.muted = NET.muted.has(peer); au.volume = clamp(1.2 - av.h.position.distanceTo(hero.getWorldPosition(_ap2)) / 70, 0.12, 1); }
    if (av.name + sub !== av.drawn) { av.drawn = av.name + sub; av.tag.userData.draw(av.name, sub); }
    const d = camera.position.distanceTo(av.tag.position);
    av.tag.scale.set(1.6 * clamp(d / 12, 0.7, 4), 0.4 * clamp(d / 12, 0.7, 4), 1);
  }
}
function setNet(text, cls) { const n = $('net'); if (!n) return; if (n.textContent !== text) n.textContent = text; n.className = cls; }
function attachRoom(room, viaClaude) {
  NET.room = room; NET.via = viaClaude ? 'claude' : 'peer';
  if (TUT.relogio) { NET.clockOff = 0; TUT.relogio = false; }   // a câmera lenta da aula tinha atrasado o mar deste aparelho
  room.onPeers(onRoomPeers, () => { NET.room = null; NET.on = false; setNet('Multiplayer desconectado · recarregue a página', 'off'); for (const p of [...NET.avatars.keys()]) dropAvatar(p); $('players').hidden = true; });
  room.onConnection(c => { NET.on = c; if (c) renderPlayers(room.peers()); else if (NET.room === room) setNet('Reconectando…', ''); });
  netSend();
}
async function netConnect() {
  NET.nick = mpNick();
  if (window.claude && typeof window.claude.use === 'function') {
    setNet('Conectando ao multiplayer…', '');
    let room = null;
    try { room = await window.claude.use('room'); } catch (e) { room = null; }
    if (room) { try { NET.user = await window.claude.use('user'); } catch (e) { NET.user = null; } attachRoom(room, true); $('bMp').hidden = false; MP.kind = 'claude'; return; }
  }
  // sem a sala do claude.ai (site do GitHub, .exe, arquivo salvo): multiplayer por código de sala
  $('bMp').hidden = false;
  setNet('Um jogador · Multiplayer (P) para jogar com amigos', 'off');
  const qp = new URLSearchParams(location.search).get('publica');
  if (qp) { MP.prefillPub = qp.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); MP.status = 'Você recebeu um convite para uma sala pública: escolha seu nome e clique em Entrar.'; MP.prefill = ''; }
  const q = new URLSearchParams(location.search).get('sala');
  if (q) { MP.prefill = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); MP.status = 'Você recebeu um convite: escolha seu nome e clique em Entrar.'; }
}
/* ---------- Multiplayer por código de sala (site do GitHub e .exe) ----------
   Mesma técnica do Losters: PeerJS (WebRTC). O servidor gratuito do PeerJS só serve para os aparelhos se acharem;
   depois a conversa é direta entre eles. Os STUN do Google e da Twilio descobrem o endereço de cada um na internet
   e, quando a rede não deixa conectar direto, o TURN gratuito repassa. Sem VPN e sem rede local.
   Diferente do Losters, ninguém transmite vídeo da tela: cada surfista manda o próprio estado (o mesmo pacote que
   vai na sala do claude.ai) e quem criou a sala repassa para os outros. O mar já é igual para todos porque as ondas
   são uma conta do tempo. Esta "sala" tem a mesma interface da room do claude.ai, então o resto do jogo não muda. */
const MP_PREFIX = 'mare-dourada-nova-', MP_MAX = 8;   // o antigo (1.4) tem salas próprias, com outro prefixo
const MP_ICE = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:global.stun.twilio.com:3478' },
  { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' },
];
const PEERJS_SRC = ['js/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.appendChild(s); }); }
async function loadPeerJS() {
  for (const src of PEERJS_SRC) { if (window.Peer) break; try { await loadScript(src); } catch (e) { } }
  return typeof window.Peer === 'function';
}
const limpa = t => { try { return window.ArcadiaFiltro ? window.ArcadiaFiltro.censurar(t) : t; } catch (e) { return t; } };   // o mesmo filtro #### do site
const cleanNick = t => limpaNick(String(t || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 12));
const limpaNick = t => limpa(t) === t ? t : 'Surfista';
function makePeerRoom(peer, isHost, code, onEnd) {
  const me = peer.id, map = new Map(), hs = [], cs = [], guests = new Map();
  let myPres = {}, connected = false, dead = false, hostConn = null, pend = { j: [], l: [], u: [] }, sched = false;
  const mk = (id, pres) => Object.freeze({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: false, presence: Object.freeze(pres || {}), updatedAt: Date.now() });
  const flush = () => {
    sched = false; const ch = { peers: Object.freeze([...map.values()]), joined: pend.j, left: pend.l, updated: pend.u }; pend = { j: [], l: [], u: [] };
    for (const h of hs) { try { h(ch); } catch (e) { console.error(e); } }
  };
  const queue = (k, p) => { pend[k].push(p); if (!sched) { sched = true; setTimeout(flush, 0); } };
  const setPeer = (id, pres) => { const had = map.has(id); const p = mk(id, pres); map.set(id, p); queue(had ? 'u' : 'j', p); };
  const delPeer = id => { const p = map.get(id); if (!p) return; map.delete(id); queue('l', p); };
  const setConn = c => { if (c === connected) return; connected = c; for (const h of cs) h(c); };
  const send = (c, msg) => { try { if (c && c.open) c.send(msg); } catch (e) { } };
  const okPres = p => p && typeof p === 'object' && !Array.isArray(p) && JSON.stringify(p).length <= 4096;   // mesmo limite da sala do claude.ai
  map.set(me, mk(me, {}));
  const room = {
    code, isHost,
    presence(patch) {
      if (dead) return Promise.resolve();
      myPres = Object.assign({}, myPres, patch); for (const k in patch) if (patch[k] === null) delete myPres[k];
      setPeer(me, myPres);
      if (isHost) for (const c of guests.values()) send(c, { u: me, p: myPres }); else send(hostConn, { p: myPres });
      return Promise.resolve();
    },
    onPeers(h) { hs.push(h); setTimeout(() => { const all = Object.freeze([...map.values()]); h({ peers: all, joined: all, left: [], updated: [] }); }, 0); return () => { const i = hs.indexOf(h); if (i >= 0) hs.splice(i, 1); }; },
    onConnection(h) { cs.push(h); setTimeout(() => h(connected), 0); return () => { const i = cs.indexOf(h); if (i >= 0) cs.splice(i, 1); }; },
    connected: () => connected,
    peers: () => Object.freeze([...map.values()]),
    count: () => map.size,
    leave(msg) {
      if (dead) return; dead = true;
      for (const id of [...map.keys()]) if (id !== me) delPeer(id);
      setConn(false);
      try { peer.destroy(); } catch (e) { }
      onEnd(msg || '');
    },
  };
  if (isHost) {
    setConn(true);
    peer.on('connection', conn => {
      conn.on('open', () => {
        if (dead) return conn.close();
        if (guests.size >= MP_MAX - 1) { send(conn, { full: 1 }); setTimeout(() => conn.close(), 500); return; }
        guests.set(conn.peer, conn);
        send(conn, { all: [...map.values()].map(p => [p.peer, p.presence]) });   // quem chega já recebe todo mundo
      });
      conn.on('data', d => {
        if (!guests.has(conn.peer) || !d || typeof d !== 'object' || !okPres(d.p)) return;
        setPeer(conn.peer, d.p);
        for (const [id, c] of guests) if (id !== conn.peer) send(c, { u: conn.peer, p: d.p });
      });
      const bye = () => { if (!guests.delete(conn.peer)) return; delPeer(conn.peer); for (const c of guests.values()) send(c, { l: conn.peer }); };
      conn.on('close', bye); conn.on('error', bye);
    });
  } else {
    hostConn = peer.connect(MP_PREFIX + code, { reliable: true });
    hostConn.on('open', () => { setConn(true); send(hostConn, { p: myPres }); });
    hostConn.on('data', d => {
      if (!d || typeof d !== 'object') return;
      if (d.full) return room.leave('A sala está cheia (no máximo ' + MP_MAX + ' surfistas).');
      if (Array.isArray(d.all)) for (const e of d.all) if (Array.isArray(e) && typeof e[0] === 'string' && e[0] !== me && okPres(e[1])) setPeer(e[0], e[1]);
      if (typeof d.u === 'string' && d.u !== me && okPres(d.p)) setPeer(d.u, d.p);
      if (typeof d.l === 'string') delPeer(d.l);
    });
    hostConn.on('close', () => room.leave('A sala acabou: quem criou saiu.'));
    hostConn.on('error', () => room.leave('A conexão com a sala caiu.'));
  }
  // se cair só o servidor de encontro, as conexões diretas continuam; tenta voltar para aceitar gente nova
  peer.on('disconnected', () => { if (!dead) { try { peer.reconnect(); } catch (e) { } } });
  return room;
}

/* ---------- Replay ----------
   O jogo grava o tempo todo os últimos 60 s (30 vezes por segundo): onde estavam você e a prancha, a pose do
   boneco e o tempo do mar. Como as ondas são uma conta do tempo, o replay mostra o MESMO mar daquele momento.
   Quando uma onda termina aparece "Replay (Q)". Câmeras de cinema se revezam; segure Shift para câmera lenta, C troca
   a câmera, Esc ou Q sai. Enquanto isso o seu surfista de verdade fica parado onde estava. */
const REC_HZ = 30, REC_MAX = 60 * REC_HZ;
const REC = { buf: [], acc: 0, rideStart: null, pending: null, ready: null, offerT: 0 };
const REPLAY = { on: false, seg: null, t: 0, dur: 0, idx: 0, shot: 0, shotT: 0, manual: false, actor: null, cut: true };
const SHOT_NAMES = ['atrás', 'do canal', 'de lado', 'drone'];
const _rpq1 = new THREE.Quaternion(), _rpq2 = new THREE.Quaternion(), _rpv1 = new V3(), _rpv2 = new V3();
function recFrame() {
  hero.updateMatrixWorld(true); board.updateMatrixWorld(true);
  const j = new Float32Array(44); let i = 0;
  for (const jt of JL()) { const q = jt.quaternion; j[i++] = q.x; j[i++] = q.y; j[i++] = q.z; j[i++] = q.w; }
  REC.buf.push({ c: clock, T, hp: hero.getWorldPosition(new V3()), hq: hero.getWorldQuaternion(new THREE.Quaternion()),
    bp: board.getWorldPosition(new V3()), bq: board.getWorldQuaternion(new THREE.Quaternion()), bs: board.getWorldScale(new V3()), j, hy: J.hips.position.y, pe: hero.userData.ch.pe });
  if (REC.buf.length > REC_MAX) REC.buf.shift();
}
function recUpdate(dt) {
  if (!started || REPLAY.on) return;
  REC.acc += dt;
  if (REC.acc >= 1 / REC_HZ) { REC.acc %= 1 / REC_HZ; recFrame(); }
  if (REC.pending && clock >= REC.pending.b) { REC.ready = REC.pending; REC.pending = null; replayOffer(); }
}
function recRideStart() { REC.rideStart = clock; }
function recRideEnd(r, reason) {
  if (REC.rideStart === null || !r || r.time < 2 || r.skim) { REC.rideStart = null; return; }
  // 2,5 s antes do drop até 2 s depois do fim (3,5 s se foi vaca, para ver o caldo)
  REC.pending = { a: REC.rideStart - 2.5, b: clock + (reason === 'wipe' ? 3.5 : 2), pts: Math.round(r.pts), reason };
  REC.rideStart = null;
}
function replayOffer() {
  const b = $('bReplay'); b.hidden = false;
  clearTimeout(REC.offerT); REC.offerT = setTimeout(() => { b.hidden = true; }, 15000);
  pop('Replay da onda: aperte Q', 'ou o botão Replay');
}
function replayMakeActor() {
  const h = makeChar(ROUPA[0], ROUPA[1], { vis: visMeu() }), b = makeBoard();
  h.visible = b.visible = false; scene.add(h); scene.add(b);
  REPLAY.actor = { h, b, J: h.userData.J };
}
function replayStart() {
  const sg = REC.ready; if (!sg || REPLAY.on) return;
  const frames = REC.buf.filter(f => f.c >= sg.a && f.c <= sg.b);
  if (frames.length < 15) { pop('Replay indisponível', 'essa onda já saiu da gravação (60 s)'); return; }
  if (!REPLAY.actor) replayMakeActor(); vesteMeu();
  applyBoardLook(REPLAY.actor.b, CFG.board, CFG.paint);
  Object.assign(REPLAY, { camTap: false, slowTap: false, seg: frames, t: 0, idx: 0, dur: frames[frames.length - 1].c - frames[0].c, shot: 0, shotT: 0, manual: false, cut: true, on: true });
  hero.visible = false; board.visible = false;
  for (const av of NET.avatars.values()) { av.h.visible = av.b.visible = av.tag.visible = false; }
  REPLAY.actor.h.visible = REPLAY.actor.b.visible = true;
  $('rbSlow').setAttribute('aria-pressed', 'false'); $('bReplay').hidden = true; $('replayBar').hidden = false; $('app').classList.add('replaying');
  if (document.pointerLockElement) document.exitPointerLock();
}
function replayStop() {
  REPLAY.on = false; REPLAY.seg = null;
  hero.visible = true; board.visible = true;
  for (const av of NET.avatars.values()) { av.h.visible = av.b.visible = av.tag.visible = true; }
  if (REPLAY.actor) REPLAY.actor.h.visible = REPLAY.actor.b.visible = false;
  $('replayBar').hidden = true; $('app').classList.remove('replaying');
  for (const k in pressed) pressed[k] = false;
}
function replayFrameAt(t) {
  const fr = REPLAY.seg, c0 = fr[0].c + t;
  let i = REPLAY.idx; if (fr[i].c > c0) i = 0;
  while (i < fr.length - 2 && fr[i + 1].c <= c0) i++;
  REPLAY.idx = i;
  const a = fr[i], b = fr[Math.min(i + 1, fr.length - 1)];
  return { a, b, k: b.c > a.c ? clamp((c0 - a.c) / (b.c - a.c), 0, 1) : 0 };
}
function replayT() { const { a, b, k } = replayFrameAt(REPLAY.t); return lerp(a.T, b.T, k); }
function replayStep(dt) {
  if (take('Escape') || take('KeyQ')) { replayStop(); return; }
  if (take('KeyC') || REPLAY.camTap) { REPLAY.camTap = false; REPLAY.manual = true; REPLAY.shot = (REPLAY.shot + 1) % SHOT_NAMES.length; REPLAY.shotT = 0; REPLAY.cut = true; }
  const slow = keys.ShiftLeft || keys.ShiftRight || REPLAY.slowTap;
  REPLAY.t += dt * (slow ? 0.35 : 1);
  if (REPLAY.t >= REPLAY.dur) { replayStop(); pop('Fim do replay'); return; }
  const { a, b, k } = replayFrameAt(REPLAY.t), A = REPLAY.actor;
  A.h.position.lerpVectors(a.hp, b.hp, k); A.h.quaternion.copy(a.hq).slerp(b.hq, k);
  A.b.position.lerpVectors(a.bp, b.bp, k); A.b.quaternion.copy(a.bq).slerp(b.bq, k); A.b.scale.copy(a.bs);
  const JLs = [A.J.hips, A.J.spine, A.J.head, A.J.shL, A.J.elL, A.J.shR, A.J.elR, A.J.hipL, A.J.knL, A.J.hipR, A.J.knR];
  for (let i = 0; i < JLs.length; i++) {
    _rpq1.set(a.j[i * 4], a.j[i * 4 + 1], a.j[i * 4 + 2], a.j[i * 4 + 3]);
    _rpq2.set(b.j[i * 4], b.j[i * 4 + 1], b.j[i * 4 + 2], b.j[i * 4 + 3]);
    JLs[i].quaternion.copy(_rpq1).slerp(_rpq2, k);
  }
  A.J.hips.position.set(0, lerp(a.hy, b.hy, k), 0); A.h.userData.ch.pe = lerp(a.pe, b.pe, k); A.h.userData.ch.molhado = 1;
  // câmera: direção do movimento suavizada (0,4 s para trás e para a frente)
  const fr = REPLAY.seg, fa = fr[Math.max(REPLAY.idx - 6, 0)], fb = fr[Math.min(REPLAY.idx + 6, fr.length - 1)];
  let dx = fb.hp.x - fa.hp.x, dz = fb.hp.z - fa.hp.z; const dl = Math.hypot(dx, dz);
  if (dl > 0.3) { dx /= dl; dz /= dl; } else { dx = 0; dz = -1; }
  if (!REPLAY.manual && (REPLAY.shotT += dt) > 3.6) { REPLAY.shotT = 0; REPLAY.shot = (REPLAY.shot + 1) % SHOT_NAMES.length; REPLAY.cut = true; }
  const pos = A.h.position;
  let px = -dz, pz = dx; if (pz > 0) { px = -px; pz = -pz; }      // lado da praia (a onda fica atrás)
  const want = _rpv1;
  if (REPLAY.shot === 0) want.set(pos.x - dx * 7, pos.y + 2.6, pos.z - dz * 7);
  else if (REPLAY.shot === 1) want.set(pos.x + dx * 6, pos.y + 1.6, pos.z - 13);
  else if (REPLAY.shot === 2) want.set(pos.x + px * 9, pos.y + 0.9, pos.z + pz * 9);
  else want.set(pos.x - dx * 10, pos.y + 12, pos.z - dz * 10 - 6);
  // o lábio tapou: entra no tubo ou chega mais perto
  _rpv2.set(pos.x, pos.y + 0.6, pos.z); { const w = wavePos(pos.x, pos.z, pos.y), sg = Math.sign(dx) || 1; let n = REPLAY.lugar || 0; if (n && !vacaTapa(_rpv2, vacaPonto(n, _rpv2, clamp(w.A, 1, 14), sg, _cv)) && (REPLAY.preso = (REPLAY.preso || 0) - dt) > 0) want.copy(_cv); else if ((n = 0), vacaTapa(_rpv2, want)) { REPLAY.preso = 1.5;  while (n < 6 && vacaTapa(_rpv2, vacaPonto(n, _rpv2, clamp(w.A, 1, 14), sg, _cv))) n++; if (n < 6) { want.copy(_cv); } } if (n !== (REPLAY.lugar || 0)) { REPLAY.lugar = n; REPLAY.cut = true; } }
  const fundo = pos.y < waterH(pos.x, pos.z) - 0.7; if (fundo !== !!REPLAY.fundo) { REPLAY.fundo = fundo; REPLAY.cut = true; }
  if (fundo) { want.set(pos.x - 2.2, pos.y + 0.1, pos.z - 2.0); want.y = Math.max(terrainH(want.x, want.z) + 0.3, Math.min(want.y, waterH(want.x, want.z) - 0.35)); }   // no caldo, a câmera mergulha
  if (REPLAY.cut) { camera.position.copy(want); REPLAY.cut = false; } else { if (REPLAY.lugar > 1) camera.position.z -= C * dt * (keys.ShiftLeft || keys.ShiftRight || REPLAY.slowTap ? 0.35 : 1); camera.position.lerp(want, 1 - Math.exp(-(REPLAY.lugar > 1 ? 9 : 3) * dt)); }
  if (!fundo) keepCamAboveWater(REPLAY.lugar > 1 ? 1 : 0);
  camera.lookAt(_rpv2.set(pos.x, pos.y + 1.1, pos.z));
  if (Math.abs(camera.fov - 58) > 0.05) { camera.fov = lerp(camera.fov, 58, 1 - Math.exp(-4 * dt)); camera.updateProjectionMatrix(); }
  placeSun(pos);
  const f1 = v => v.toFixed(1).replace('.', ',');
  const info = f1(REPLAY.t) + ' de ' + f1(REPLAY.dur) + ' s · câmera ' + SHOT_NAMES[REPLAY.shot] + (slow ? ' · câmera lenta' : '');
  if ($('rbInfo').textContent !== info) $('rbInfo').textContent = info;
  $('rbFill').style.width = (100 * REPLAY.t / REPLAY.dur).toFixed(1) + '%';
}

/* ---------- Aula de surfe (tutorial) ----------
   Ensina jogando: um passo por vez, no controle que a pessoa está usando. Cada passo termina quando ela FAZ a coisa.
   Sozinho na praia, o tempo anda mais devagar na hora de levantar e enquanto se aprende a virar (câmera lenta).
   Abre sozinha só para quem nunca jogou; depois, pelo botão Tutorial (tela inicial e Configurações) ou L.
   Não mexe em recorde, desafios nem ajustes: só guarda que a aula já foi vista. */
const AULA_K = 'mare-dourada-tutorial';
const dedo = (a, b) => TUT.teclado ? b : a;
const naOnda = () => S.mode === 'ride' || S.mode === 'air';
// a próxima onda que ainda não quebrou onde a pessoa está
function aulaOnda() { let nw = null, eta = 99; for (const w of W) { const e = (w.zc - S.pos.z) / C; if (e > -0.6 && e < eta && brokenAge(w, S.pos.x) < 0.3 && WTYPES[w.type] && !WTYPES[w.type].zAbs) { eta = e; nw = w; } } return { nw, eta }; }
// como pegar a onda, na ordem em que acontece: ir ao pico, virar, esperar, remar, levantar
function aulaPega() {
  const { nw, eta } = aulaOnda(), longe = nw && nw.zBreak - S.pos.z > 16;
  if (S.canCatch) return { h: 'Agora: de pé!', p: dedo('Toque em <b>Em pé</b>.', 'Aperte <b>Espaço</b>.'), a: 'tJump', k: 0.3 };
  if (longe && eta > 1.5 || !nw) return clock < peakCool - 1 ? { h: 'Espere a onda', p: 'A próxima já vem lá do fundo. Fique parado.' } : { h: 'Volte para o pico', p: dedo('Toque em <b>Pico</b>, no alto da tela.', 'Aperte <b>G</b>.'), a: 'bPeak' };
  if (Math.cos(S.heading) > -0.6) return { h: 'Vire para a praia', p: dedo('Círculo <b>para o lado</b> até o bico apontar para a areia.', 'Use <b>A</b> ou <b>D</b> até o bico apontar para a areia.'), a: 'stick' };
  if (eta > 2.6) return { h: 'Espere a onda', p: 'Ela vem por trás de você e chega em <b>' + Math.ceil(eta - 2.4) + ' s</b>. Fique parado.' };
  return { h: 'Reme agora!', p: dedo('Círculo <b>para cima</b> e não solte. O botão vai virar <b>Em pé</b>.', 'Segure <b>W</b> e não solte. Já já é a hora do <b>Espaço</b>.'), a: 'stick', k: 0.6 };
}
const AULA = [
  { h: 'Ande pela areia', p: () => dedo('Arraste o <b>círculo</b> da esquerda.', '<b>W A S D</b> anda. <b>Shift</b> corre.'), a: 'stick', feito: a => a.anda > 3.5 },
  { h: 'Olhe em volta', p: () => dedo('Arraste o dedo no <b>lado direito</b> da tela.', 'Mexa o <b>mouse</b>. Se não girar, clique no jogo.'), a: 'aulaDedo', feito: a => a.olha > 0.4 },
  { h: 'Pegue a prancha', p: () => dedo('Vá até a <b>seta amarela</b> e toque em <b>Prancha</b>.', 'Vá até a <b>seta amarela</b> e aperte <b>E</b>.'), a: () => Math.hypot(board.position.x - S.pos.x, board.position.z - S.pos.z) < 2.4 ? 'tAct' : 'stick', feito: () => S.hasBoard },
  { h: 'Entre no mar', p: () => 'Ande para dentro da água até deitar na prancha.', a: 'stick', feito: () => S.mode === 'paddle' },
  { h: 'Reme e vire', p: () => dedo('Círculo <b>para cima</b> rema. <b>Para os lados</b> vira a prancha.', '<b>W</b> rema. <b>A</b> e <b>D</b> viram a prancha.'), a: 'stick', mar: 1, feito: a => a.rema > 2 && a.vira > 0.5 },
  { h: 'Fure a onda', mar: 1, feito: a => a.fura > 0.7,
    p: () => S.duck ? dedo('Segure <b>Furar</b> para ficar embaixo.', 'Segure <b>Espaço</b> para ficar embaixo.') : Math.cos(S.heading) < 0.2 ? 'Vire o bico para o fundo do mar.' : waterH(S.pos.x, S.pos.z) - terrainH(S.pos.x, S.pos.z) < 1.15 ? 'Aqui é raso. Reme mais para o fundo.' : dedo('Toque em <b>Furar</b> para passar por baixo da espuma.', 'Aperte <b>Espaço</b> para passar por baixo da espuma.'),
    a: () => S.duck || Math.cos(S.heading) > 0.2 && waterH(S.pos.x, S.pos.z) - terrainH(S.pos.x, S.pos.z) >= 1.15 ? 'tJump' : 'stick' },
  { h: 'Vá para o pico', p: () => 'É onde a onda começa a quebrar. ' + dedo('Toque em <b>Pico</b>, no alto da tela.', 'Aperte <b>G</b>.'), a: 'bPeak', comeca: () => { TUT.pico = false; }, feito: () => TUT.pico || naOnda() },
  { h: 'Pegue a onda', onda: 1, feito: () => naOnda() },
  { h: 'Vire na onda', onda: 1, p: () => dedo('Toque curto <b>para o lado</b> ajusta a linha. Segurando, você sobe até o lábio.', 'Toque curto em <b>A</b> ou <b>D</b> ajusta a linha. Segurando, você sobe até o lábio.'), a: 'stick', k: 0.45, feito: a => a.linha > 0.45 },
  { h: 'Ganhe velocidade', onda: 1, p: () => dedo('Círculo <b>para cima</b> acelera. <b>Para baixo</b> freia.', '<b>W</b> acelera. <b>S</b> freia.'), a: 'stick', k: 0.5, feito: a => a.corre > 0.8 },
  { h: 'Saia da onda', p: () => dedo('Toque em <b>Sair</b> antes que ela feche em você.', 'Aperte <b>E</b> antes que ela feche em você.'), a: 'tAct', k: 0.6, feito: () => !naOnda() },
  { h: 'Pronto, o mar é seu', fim: 1, p: () => '', feito: () => false }
];
function aulaFim() {
  return [['Tubo', dedo('segure <b>Abaixar</b> quando o lábio passar por cima.', 'segure <b>Ctrl</b> ou <b>C</b> quando o lábio passar por cima.')],
    ['Aéreo', dedo('suba rápido e toque em <b>Aéreo</b> na crista.', 'suba rápido e aperte <b>Espaço</b> na crista.')],
    ['Caldo', dedo('círculo <b>para cima</b> nada até a prancha.', '<b>W</b> nada até a prancha.')],
    ['Desafios', dedo('estão no botão <b>Prancha</b>, no alto.', 'aperte <b>B</b>. Lá você também troca a prancha.')]].map(([t, d]) => '<li><strong>' + t + ':</strong> ' + d + '</li>').join('');
}
function aulaMira(id) { if (id === TUT.alvo) return; if (TUT.alvo) $(TUT.alvo).classList.remove('alvo'); TUT.alvo = id || null; if (id) $(id).classList.add('alvo'); }
function aulaTexto(id, html) { if (TUT[id] !== html) { TUT[id] = html; $(id).innerHTML = html; } }
function aulaVai(i) {
  TUT.i = i; TUT.t = 0; TUT.ok = 0; TUT.ac = { anda: 0, olha: 0, rema: 0, vira: 0, fura: 0, linha: 0, corre: 0 };
  const q = AULA[i]; if (q.comeca) q.comeca();
  $('aula').classList.remove('feito'); $('aula').classList.toggle('fim', !!q.fim); $('aulaL').hidden = !q.fim; $('aulaPula').hidden = !!q.fim;
  $('aulaN').textContent = q.fim ? 'Aula completa' : (i + 1) + ' de ' + (AULA.length - 1); $('aulaB').style.width = 100 * i / (AULA.length - 1) + '%';
  $('aulaSai').firstChild.textContent = q.fim ? 'Surfar' : 'Fechar aula';
}
function aulaAbre(on) {
  if (on === false) {
    if (!TUT.on) return; TUT.on = false; aulaMira(null); $('aula').hidden = true; $('app').classList.remove('aula');
    try { localStorage.setItem(AULA_K, '1'); } catch (e) { }
    return;
  }
  if (!started) return;
  if (REPLAY.on) replayStop();
  openSettings(false); boardOpen(false); mpOpen(false); menuOpen(false); $('help').hidden = true;
  if (S.ride && !naOnda()) endRide('lost'); else if (S.ride) endRide('kick');
  respawn();
  TUT.on = true; TUT.ritmo = 1; $('aula').hidden = false; $('app').classList.add('aula'); aulaVai(0); aulaPasso(0);
}
function aulaPula() { if (AULA[TUT.i].fim) aulaAbre(false); else aulaVai(TUT.i + 1); }
let aulaYaw = 0, aulaPit = 0;
function aulaPasso(dt) {
  const q = AULA[TUT.i], a = TUT.ac, ax = axisX(), ay = axisY();
  TUT.t += dt / Math.max(TUT.ritmo, 0.1);
  // o que a pessoa já fez neste passo
  if (S.mode === 'walk') a.anda += Math.hypot(S.vx, S.vz) * dt;
  if (clock - lastLook < 0.1) a.olha += Math.abs(angDiff(camYaw, aulaYaw)) + Math.abs(camPitch - aulaPit); aulaYaw = camYaw; aulaPit = camPitch;
  if (S.mode === 'paddle') { if (ay > 0.3) a.rema += dt; a.vira += Math.abs(ax) > 0.15 ? Math.abs(ax) * 1.9 * dt : 0; if (S.duck) a.fura = Math.max(a.fura, S.duck.t); }
  if (naOnda() && S.ride && S.ride.time > 0.5) { if (Math.abs(ax) > 0.3) a.linha += dt; if (ay > 0.3) a.corre += dt; }
  if (TUT.ok) { if ((TUT.ok -= dt / Math.max(TUT.ritmo, 0.1)) <= 0) aulaVai(TUT.i + 1); return; }
  if (TUT.t > 1 && !q.fim && q.feito(a)) { TUT.ok = naOnda() ? 0.6 : 0.9; $('aula').classList.add('feito'); $('aulaB').style.width = 100 * (TUT.i + 1) / (AULA.length - 1) + '%'; aulaMira(null); return; }
  // o que dizer agora: o passo, ou o que falta para poder fazer o passo
  let d = { h: q.h, p: q.p ? q.p() : '', a: typeof q.a === 'function' ? q.a() : q.a, k: q.k };
  const agua = q.mar || q.onda || TUT.i === 6;
  if (q.fim) aulaTexto('aulaL', aulaFim());
  else if (S.mode === 'wipe') d = { h: 'Tomou um caldo', p: 'Acontece com todo mundo. ' + dedo('Círculo <b>para cima</b> nada até a prancha.', '<b>W</b> nada até a prancha.'), a: 'stick' };
  else if (agua && S.mode === 'skim') d = { h: 'Isto é skim', p: dedo('Toque em <b>Descer</b> e entre no mar de novo.', 'Aperte <b>E</b> para descer e entre no mar de novo.'), a: 'tAct' };
  else if ((agua || TUT.i === 3) && S.mode === 'walk' && !S.hasBoard) d = { h: 'Cadê a prancha?', p: AULA[2].p(), a: AULA[2].a() };
  else if (agua && S.mode === 'walk') d = TUT.i >= 6 ? { h: 'Volte para o pico', p: dedo('Toque em <b>Pico</b>, no alto da tela.', 'Aperte <b>G</b>.'), a: 'bPeak' } : { h: 'Volte para o mar', p: AULA[3].p(), a: 'stick' };
  else if (q.onda && !naOnda()) d = aulaPega();
  TUT.k = d.k || 1;
  aulaTexto('aulaH', d.h); aulaTexto('aulaP', d.p); aulaMira(TUT.teclado ? null : d.a);
}
// câmera lenta só para quem está sozinho: com outras pessoas o mar é o mesmo para todos
function aulaRitmo(real) {
  const k = NET.room || REPLAY.on || !started || TUT.ok && !naOnda() ? 1 : TUT.k || 1;
  return TUT.ritmo += (k - TUT.ritmo) * (1 - Math.exp(-6 * real));
}
// nunca jogou: nenhum recorde, desafio, apelido ou ajuste guardado neste aparelho (nem do jogo antigo)
function aulaNovato() { try { return !['mare-dourada-tutorial', 'mare-dourada-best-novo', 'mare-dourada-best', 'mare-dourada-desafios', 'mare-dourada-nome', 'mare-dourada-cfg'].some(k => localStorage.getItem(k)); } catch (e) { return false; } }
const AULA_NOVATO = aulaNovato();
$('bTut').addEventListener('click', () => { menuOpen(false); aulaAbre(true); });
$('aulaPula').addEventListener('click', e => { e.currentTarget.blur(); aulaPula(); });   // blur: senão o Espaço apertaria o botão de novo
$('aulaSai').addEventListener('click', () => aulaAbre(false));
$('goAula').addEventListener('click', () => { $('go').click(); aulaAbre(true); });

/* ---------- Ir para o pico (G) ----------
   Leva você, deitado na prancha, para logo além de onde a próxima onda vai quebrar, de frente para a areia: é só
   remar (W) quando ela chegar e ficar de pé (Espaço). Espera de 8 s entre um uso e outro. */
let peakCool = 0;
function goPeak() {
  if (REPLAY.on || !started) return;
  if (!(S.mode === 'walk' || S.mode === 'paddle')) { pop('Agora não', 'só andando ou remando'); return; }
  if (clock < peakCool) { pop('Espere um pouco', Math.ceil(peakCool - clock) + ' s para ir de novo'); return; }
  // a próxima onda que ainda não quebrou, com pelo menos 4 s para você se ajeitar
  let best = null;
  for (const w of W) { if (w.reform || w.type === 'beira' || w.type === 'surgente') continue; if (-w.e > 4 && (!best || w.e > best.e)) best = w; }
  if (!best) best = W.reduce((b, w) => (!b || w.e < b.e) ? w : b, null);   // todas já quebraram: espera a mais nova
  const x = clamp(best.x0 + (best.mode === 2 ? best.dir * 16 : 0), -BH + 20, BH - 20);
  const z = clamp(best.zBreak + 10, 40, Z0 - 25);
  S.hasBoard = true; S.pos.set(x, 0, z); S.vx = S.vz = 0; S.speed = 0; S.wx = S.wz = 0; S.duck = null;
  S.heading = Math.PI; S.facing = Math.PI;                            // de frente para a areia
  enterPaddle(false);
  rig.quaternion.setFromEuler(new THREE.Euler(0, Math.PI, 0));
  camYaw = Math.PI; lastLook = -10;
  camera.position.set(x, waterH(x, z + 8) + 3, z + 8);
  peakCool = clock + 8; TUT.pico = true;
  const tb = Math.max(0, Math.round(-best.e));
  pop('No pico!', (WTYPES[best.type] ? WTYPES[best.type].name : 'Onda') + (tb ? ' · quebra em ' + tb + ' s' : '') + (TUT.on ? '' : ' · reme com W'));
}
$('bPeak').addEventListener('click', goPeak);
$('bReplay').addEventListener('click', replayStart);
$('rbCam').addEventListener('click', () => { REPLAY.camTap = true; });
$('rbSlow').addEventListener('click', () => { REPLAY.slowTap = !REPLAY.slowTap; $('rbSlow').setAttribute('aria-pressed', REPLAY.slowTap); });
$('rbExit').addEventListener('click', () => { if (REPLAY.on) replayStop(); });
const MP = { state: 'idle', status: '', code: '', peer: null, kind: null, list: null };
/* ---------- Salas públicas (servidor de mensagens) ----------
   Como no Gorilla Tag: qualquer um entra numa sala aberta. O estado de cada surfista e o chat passam por um
   servidor público de mensagens (MQTT: HiveMQ; reserva: Mosquitto). Os jogadores só falam com o servidor, nunca
   entre si, então ninguém vê o IP de ninguém. A segurança é fraca de propósito: o código da sala aparece na lista
   de salas abertas e qualquer um que souber entra e escuta. Por isso nada pessoal viaja: só apelido, posição,
   placar e chat, e cada página confere o que recebe (tamanho, números, texto puro). */
const MQTT_SRC = ['js/mqtt.min.js', 'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js'];
const MQTT_BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const MQ_BASE = 'maredourada/novo1/', MQ_MAX = 10;
const mqId = () => 'u' + Math.random().toString(36).slice(2, 11);
const pubCode = () => 'P' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0]).join('');
async function loadMqtt() {
  for (const src of MQTT_SRC) { if (window.mqtt) break; try { await loadScript(src); } catch (e) { } }
  return !!(window.mqtt && window.mqtt.connect);
}
// conecta no primeiro servidor que responder (8 s cada). will = tópico que o servidor limpa se a conexão cair
async function mqOpen(will) {
  for (const url of MQTT_BROKERS) {
    const c = await new Promise(res => {
      let settled = false;
      const opts = { connectTimeout: 7000, reconnectPeriod: 0, clean: true, clientId: 'md_' + Math.random().toString(36).slice(2, 12) };
      if (will) opts.will = { topic: will, payload: '', qos: 0, retain: true };
      let cl; try { cl = mqtt.connect(url, opts); } catch (e) { return res(null); }
      const t = setTimeout(() => { if (!settled) { settled = true; try { cl.end(true); } catch (e) { } res(null); } }, 8000);
      cl.once('connect', () => { if (settled) return; settled = true; clearTimeout(t); res(cl); });
      cl.once('error', () => { if (settled) return; settled = true; clearTimeout(t); try { cl.end(true); } catch (e) { } res(null); });
    });
    if (c) { c.options.reconnectPeriod = 3000; return c; }
  }
  return null;
}
// lista de salas abertas: cada sala se anuncia a cada 5 s; vale o anúncio dos últimos 25 s
async function mqList() {
  const cl = await mqOpen(null); if (!cl) return [];
  const rooms = {};
  await new Promise(res => {
    cl.on('message', (t, b) => { const code = t.split('/').pop(); try { const j = JSON.parse(b.toString()); if (j && typeof j.n === 'number' && typeof j.t === 'number') rooms[code] = j; } catch (e) { } });
    cl.subscribe(MQ_BASE + 'lobby/+'); setTimeout(res, 2500);
  });
  try { cl.end(true); } catch (e) { }
  const now = Date.now();
  return Object.entries(rooms).filter(([c, j]) => /^[A-Z0-9]{3,8}$/.test(c) && Math.abs(now - j.t) < 25000 && j.n > 0)
    .map(([code, j]) => ({ code, n: Math.min(Math.round(j.n), 99), v: String(j.v || '').slice(0, 12) })).sort((a, b) => b.n - a.n).slice(0, 12);
}
function makeMqttRoom(cl, code, me, onEnd) {
  const base = MQ_BASE + 's/' + code + '/p/', lobbyT = MQ_BASE + 'lobby/' + code;
  const map = new Map(), seenAt = new Map(), hs = [], cs = [];
  let myPres = {}, dead = false, connected = true, pend = { j: [], l: [], u: [] }, sched = false, lastPub = 0, pubT = 0;
  const mk = (id, pres) => Object.freeze({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: false, presence: Object.freeze(pres || {}), updatedAt: Date.now() });
  const flush = () => { sched = false; const ch = { peers: Object.freeze([...map.values()]), joined: pend.j, left: pend.l, updated: pend.u }; pend = { j: [], l: [], u: [] }; for (const h of hs) { try { h(ch); } catch (e) { console.error(e); } } };
  const queue = (k, p) => { pend[k].push(p); if (!sched) { sched = true; setTimeout(flush, 0); } };
  const setPeer = (id, pres) => { const had = map.has(id); const p = mk(id, pres); map.set(id, p); queue(had ? 'u' : 'j', p); };
  const delPeer = id => { const p = map.get(id); if (!p) return; map.delete(id); seenAt.delete(id); queue('l', p); };
  const setConn = c => { if (c === connected) return; connected = c; for (const h of cs) h(c); };
  const okPres = p => p && typeof p === 'object' && !Array.isArray(p);
  map.set(me, mk(me, {}));
  cl.on('message', (topic, buf) => {
    if (dead || !topic.startsWith(base)) return;
    const id = topic.slice(base.length);
    if (!/^[a-z0-9_]{4,24}$/.test(id) || id === me) return;
    if (!buf || !buf.length) return delPeer(id);               // saiu (ou o servidor limpou ao cair)
    if (buf.length > 4096) return;                              // mesmo limite da sala do claude.ai
    let pr; try { pr = JSON.parse(buf.toString()); } catch (e) { return; }
    if (!okPres(pr)) return;
    seenAt.set(id, performance.now()); setPeer(id, pr);
  });
  cl.subscribe(base + '+', { qos: 0 });
  cl.on('connect', () => { setConn(true); cl.subscribe(base + '+', { qos: 0 }); });
  cl.on('close', () => setConn(false)); cl.on('offline', () => setConn(false));
  // quem sumiu sem avisar: 10 s sem notícia = saiu
  const sweep = setInterval(() => { const now = performance.now(); for (const [id, t] of seenAt) if (now - t > 10000) delPeer(id); }, 2000);
  const announce = () => { if (!dead && connected) cl.publish(lobbyT, JSON.stringify({ n: map.size, t: Date.now(), v: GAME_VERSION }), { qos: 0, retain: true }); };
  const lobbyI = setInterval(announce, 5000); setTimeout(announce, 600);
  // no máximo 10 mensagens por segundo (servidor público)
  const pub = () => { pubT = 0; lastPub = performance.now(); if (!dead && connected) cl.publish(base + me, JSON.stringify(myPres), { qos: 0, retain: true }); };
  const room = {
    code,
    presence(patch) {
      if (dead) return Promise.resolve();
      myPres = Object.assign({}, myPres, patch); for (const k in patch) if (patch[k] === null) delete myPres[k];
      setPeer(me, myPres);
      const wait = 100 - (performance.now() - lastPub);
      if (wait <= 0) pub(); else if (!pubT) pubT = setTimeout(pub, wait);
      return Promise.resolve();
    },
    onPeers(h) { hs.push(h); setTimeout(() => { const all = Object.freeze([...map.values()]); h({ peers: all, joined: all, left: [], updated: [] }); }, 0); return () => { const i = hs.indexOf(h); if (i >= 0) hs.splice(i, 1); }; },
    onConnection(h) { cs.push(h); setTimeout(() => h(connected), 0); return () => { const i = cs.indexOf(h); if (i >= 0) cs.splice(i, 1); }; },
    connected: () => connected,
    peers: () => Object.freeze([...map.values()]),
    count: () => map.size,
    leave(msg) {
      if (dead) return; dead = true;
      clearInterval(sweep); clearInterval(lobbyI); clearTimeout(pubT);
      try { cl.publish(base + me, '', { qos: 0, retain: true }); if (map.size <= 1) cl.publish(lobbyT, '', { qos: 0, retain: true }); } catch (e) { }
      for (const id of [...map.keys()]) if (id !== me) delPeer(id);
      setConn(false);
      setTimeout(() => { try { cl.end(); } catch (e) { } }, 400);
      onEnd(msg || '');
    }
  };
  return room;
}
async function mpPublic(code) {
  if (MP.state !== 'idle') return;
  const nick = cleanNick(($('mpName') || {}).value) || NET.nick || 'Surfista';
  try { localStorage.setItem('mare-dourada-nome', nick); } catch (e) { }
  NET.nick = nick;
  MP.state = 'connecting'; MP.status = 'Carregando as salas públicas…'; mpRender();
  if (!(await loadMqtt())) { MP.state = 'idle'; MP.status = 'Não foi possível carregar as salas públicas. Confira a internet.'; return mpRender(); }
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (code.length < 3) {
    MP.status = 'Procurando uma sala aberta…'; mpRender();
    const list = await mqList(); MP.list = list;
    const open = list.find(r => r.n < MQ_MAX && r.v === GAME_VERSION) || list.find(r => r.n < MQ_MAX);
    code = open ? open.code : pubCode();
  }
  const me = mqId();
  MP.status = 'Entrando na sala pública ' + code + '…'; mpRender();
  const cl = await mqOpen(MQ_BASE + 's/' + code + '/p/' + me);
  if (!cl) { MP.state = 'idle'; MP.status = 'O servidor de salas públicas não respondeu (8 s). Tente de novo.'; return mpRender(); }
  NET.joinedAt = Date.now();
  const room = makeMqttRoom(cl, code, me, mpEnded);
  MP.room = room; MP.code = code; MP.kind = 'pub'; MP.state = 'in'; MP.status = '';
  attachRoom(room, false);
  oddRoom(code);
  mpRender();
}
async function mpBrowse() {
  MP.status = 'Procurando salas abertas…'; mpRender();
  if (!(await loadMqtt())) { MP.status = 'Não foi possível carregar as salas públicas.'; return mpRender(); }
  MP.list = await mqList();
  MP.status = MP.list.length ? '' : 'Nenhuma sala aberta agora. Clique em "Entrar numa sala pública" para abrir uma.';
  mpRender();
}

/* ---------- Chat de texto ----------
   Enter abre, Enter manda, Esc fecha. A mensagem vai na presença (todo mundo na sala pode mandar, inclusive na sala
   do claude.ai), no máximo 120 letras e uma a cada 1,2 s. Quem recebe mostra como texto puro, nunca como HTML. */
const cleanMsg = t => limpa(String(t || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120));
// Na Arcádia o chat é o do site, separado por idade: com ele ligado, o daqui não manda nem mostra nada.
// Aberto direto pelo endereço do jogo (sem o site em volta) também não tem chat, porque ali não dá para saber a idade.
function chatDoSite() {
  try { if (window.parent !== window && window.parent.ArcadiaChat) return window.parent.ArcadiaChat; } catch (e) { }
  return null;
}
function chatDaquiVale() {
  const site = chatDoSite(); if (site) return site.ligado() !== true;
  return !(window.parent === window && /\.github\.io$/.test(location.hostname));
}
function chatOpen() {
  if (!NET.room) return;
  if (!chatDaquiVale()) {
    const site = chatDoSite(); if (!site) { feed('O chat fica dentro da Arcádia. Abra o jogo por lá.'); return; }
    if (document.pointerLockElement) document.exitPointerLock();
    for (const k in keys) keys[k] = false;
    site.abrir('sala'); return;
  }
  $('chatBox').hidden = false; const i = $('chatIn'); i.value = ''; i.focus();
  if (document.pointerLockElement) document.exitPointerLock();
  for (const k in keys) keys[k] = false;
}
function chatClose() { $('chatBox').hidden = true; $('chatIn').blur(); }
function chatSend(t) {
  t = cleanMsg(t); if (!t || !NET.room || !chatDaquiVale()) return;
  const now = performance.now();
  if (now - CHAT.last < 1200) { feed('Espere um pouco para mandar outra mensagem.'); return; }
  CHAT.last = now; CHAT.n++; NET.chat = { i: CHAT.n, t };
  feed('Você: ' + t, true); netSend();
}
$('modClose').addEventListener('click', () => modsOpen(false));
$('chatIn').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); chatSend($('chatIn').value); chatClose(); }
  else if (e.key === 'Escape') { e.preventDefault(); chatClose(); }
  e.stopPropagation();
});

/* ---------- Chat de voz (só nas salas com código, entre amigos) ----------
   Liga no Multiplayer; segure V para falar. A voz vai direto entre os aparelhos (PeerJS), então os amigos da sala
   veem o IP uns dos outros: por isso não existe voz nas salas públicas. O volume cai com a distância na praia. */
async function voiceToggle() {
  if (VOICE.on) return voiceOff();
  if (!(MP.kind === 'peer' && MP.peer)) { MP.status = 'Voz só nas salas com amigos (código).'; return mpRender(); }
  try { VOICE.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { MP.status = 'O microfone não foi liberado.'; return mpRender(); }
  VOICE.stream.getAudioTracks().forEach(t => { t.enabled = false; });   // só fala segurando V
  VOICE.on = true; MP.status = 'Voz ligada: segure V para falar.'; voiceSync(); mpRender();
}
function voiceOff() {
  VOICE.on = false; VOICE.talking = false;
  for (const c of VOICE.calls.values()) { try { c.close(); } catch (e) { } }
  VOICE.calls.clear();
  for (const a of VOICE.audios.values()) { a.srcObject = null; a.remove(); }
  VOICE.audios.clear();
  if (VOICE.stream) VOICE.stream.getTracks().forEach(t => t.stop());
  VOICE.stream = null;
  if ($('mp') && !$('mp').hidden) mpRender();
}
function voiceTalk(on) {
  if (!VOICE.on || !VOICE.stream || VOICE.talking === on) return;
  VOICE.talking = on; VOICE.stream.getAudioTracks().forEach(t => { t.enabled = on; });
}
function voiceAttach(call) {
  VOICE.calls.set(call.peer, call);
  call.on('stream', s => {
    let a = VOICE.audios.get(call.peer);
    if (!a) { a = document.createElement('audio'); a.autoplay = true; document.body.appendChild(a); VOICE.audios.set(call.peer, a); }
    a.srcObject = s; a.muted = NET.muted.has(call.peer); a.play().catch(() => { });
  });
  const gone = () => { VOICE.calls.delete(call.peer); const a = VOICE.audios.get(call.peer); if (a) { a.srcObject = null; a.remove(); VOICE.audios.delete(call.peer); } };
  call.on('close', gone); call.on('error', gone);
}
function voiceIncoming(call) {
  if (!VOICE.on || !VOICE.stream || VOICE.calls.has(call.peer)) { try { call.close(); } catch (e) { } return; }
  call.answer(VOICE.stream); voiceAttach(call);
}
// cada par de amigos com voz ligada abre uma chamada (quem tem o rótulo menor liga)
function voiceSync() {
  if (!VOICE.on || !MP.peer || !MP.room || MP.kind !== 'peer') return;
  const me = MP.peer.id, peers = MP.room.peers();
  for (const p of peers) {
    if (p.peer === me || !p.presence || !p.presence.vo || VOICE.calls.has(p.peer)) continue;
    if (me < p.peer) { try { const call = MP.peer.call(p.peer, VOICE.stream); if (call) voiceAttach(call); } catch (e) { } }
  }
  for (const id of [...VOICE.calls.keys()]) if (!peers.some(p => p.peer === id && p.presence && p.presence.vo)) { try { VOICE.calls.get(id).close(); } catch (e) { } }
}
function muteToggle(id) {
  if (NET.muted.has(id)) NET.muted.delete(id); else NET.muted.add(id);
  const a = VOICE.audios.get(id); if (a) a.muted = NET.muted.has(id);
  mpRender();
}

/* ---------- Brechas (mods): mudam o jogo só no seu aparelho ----------
   Cada um pode "quebrar" o próprio jogo (velocidade, gravidade, prancha gigante...). Os outros só veem o resultado
   (você voando, por exemplo) e um selo "mod" no seu nome. De propósito, não existe console para colar código: assim
   ninguém consegue te convencer a rodar algo que leia seus dados ou mande seu IP para outro lugar. */
function modsOpen(open) {
  const el = $('modSheet'); el.hidden = open === undefined ? !el.hidden : !open;
  if (!el.hidden) { modsRender(); if (document.pointerLockElement) document.exitPointerLock(); }
}
function modsRender() {
  const box = $('modBody'); if (!box) return;
  box.textContent = '';
  const p = document.createElement('p'); p.className = 'note';
  p.textContent = 'Brechas mudam o jogo só para você. Os outros jogadores veem "mod" no seu nome e o que você faz (voando, correndo demais), mas o jogo deles continua normal.';
  box.appendChild(p);
  const row = (label, input) => { const l = document.createElement('label'); l.className = 'modrow'; const s = document.createElement('span'); s.textContent = label; l.append(input, s); box.appendChild(l); };
  const chk = (key, label, after) => { const i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!MODS[key]; i.addEventListener('change', () => { MODS[key] = i.checked; if (after) after(); }); row(label, i); };
  const sp = document.createElement('input'); sp.type = 'range'; sp.min = '1'; sp.max = '3'; sp.step = '0.25'; sp.value = String(MODS.speed);
  const out = document.createElement('output'); out.textContent = String(MODS.speed).replace('.', ',') + '×';
  sp.addEventListener('input', () => { MODS.speed = +sp.value; out.textContent = String(MODS.speed).replace('.', ',') + '×'; });
  const l = document.createElement('label'); l.className = 'range'; const t = document.createElement('span'); t.textContent = 'Velocidade'; l.append(t, sp, out); box.appendChild(l);
  chk('lowGrav', 'Gravidade da Lua (pulos e aéreos)');
  chk('noWipe', 'Nunca tomar vaca');
  chk('bigBoard', 'Prancha gigante', () => applyBoardLook(board, CFG.board, CFG.paint));
  chk('waterWalk', 'Andar sobre a água');
  chk('ownWaves', 'Minhas ondas (usa os seus Ajustes mesmo sem ser o anfitrião: o mar fica diferente só para você)', () => { WCACHE.clear(); });
}

/* ---------- ? ---------- */
const MORSE = { M: '--', O: '---', R: '.-.', T: '-' };
function morseSeq(word) {
  const s = [];
  for (const ch of word) { const c = MORSE[ch] || ''; for (let i = 0; i < c.length; i++) { s.push([1, c[i] === '-' ? 3 : 1]); s.push([0, 1]); } s[s.length - 1] = [0, 3]; }
  s.push([0, 7]); return s;
}
function oddInit() {
  const g = makeChar(0xd9d6cf, 0xcfcac0);
  const pale = new THREE.MeshStandardMaterial({ color: 0xe6e2da, roughness: 1 });
  pale.skinning = true; g.traverse(o => { if (o.isMesh) { o.material = pale; o.castShadow = false; } });
  const Jp = g.userData.J;
  Jp.hips.position.y = 0.28; Jp.hipL.rotation.x = -1.45; Jp.hipR.rotation.x = -1.45; Jp.knL.rotation.x = 1.55; Jp.knR.rotation.x = 1.55;
  Jp.head.rotation.x = 0.12; Jp.shL.rotation.z = 0.12; Jp.shR.rotation.z = -0.12;
  const b = makeBoard(); applyBoardLook(b, 'short', 'classica');
  b.userData.mat.map = null; b.userData.mat.color.setHex(0xb9b4aa);
  const grp = new THREE.Group(); g.position.set(0, 0.04, -0.1); grp.add(b, g); grp.visible = false; scene.add(grp);
  ODD.pale = grp;
  scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.color && o.material.color.getHex() === 0xfff1b8) ODD.lamp = o.material; });
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c2 = cv.getContext('2d');
  c2.font = '700 96px Georgia, serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillStyle = 'rgba(64,46,30,0.6)'; c2.fillText('MORTO', 256, 66);
  const sx = -BH + 70, sz = SHORE - 7;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  m.rotation.set(-Math.PI / 2, 0, 0.35); m.position.set(sx, terrainH(sx, sz) + 0.03, sz); m.renderOrder = 1; scene.add(m);
}
function oddRoom(code) { oddCurse(code === 'MORTO'); }
function oddCurse(on) {
  if (ODD.cursed === on) return;
  ODD.cursed = on; WCACHE.clear();
  if (on) {
    const fogC = new THREE.Color(0x12161a);
    skyU.uZenith.value.setHex(0x040608); skyU.uHorizon.value.setHex(0x161b20); skyU.uSunColor.value.setHex(0x2a2e33);
    scene.fog.color.copy(fogC); scene.fog.near = 18; scene.fog.far = 200;
    waterU.uFogColor.value.copy(fogC); waterU.uFogNear.value = 18; waterU.uFogFar.value = 200;
    for (const mm of [water.material, farWater.material]) { mm.uniforms.uFogColor.value.copy(fogC); mm.uniforms.uFogNear.value = 18; mm.uniforms.uFogFar.value = 200; }
    for (const mm of [water.material, farWater.material]) { mm.uniforms.uDeep.value.setHex(0x02070a); mm.uniforms.uShallow.value.setHex(0x0a2226); }
    waterU.uDeep.value.setHex(0x02070a); waterU.uShallow.value.setHex(0x0a2226);
    skyU.uNuvC.value.w = 0;
    sun.intensity = 0.12; hemi.intensity = 0.22;
    ODD.paleOn = true; ODD.px = S.pos.x + 6; ODD.pz = S.pos.z + 16; ODD.curseT = 0; ODD.said = 0;
  } else {
    ODD.paleOn = false; skyU.uNuvC.value.w = 1; applyPreset(presetKey); wxCloud = -1; applyWeather();
  }
}
function oddUpdate(dt) {
  if (!ODD.pale) return;
  if (ODD.morseQ && ODD.lamp) {
    ODD.morseS += dt; const [on, len] = ODD.morseQ[ODD.morseI];
    ODD.lamp.color.setHex(on ? 0xfff1b8 : 0x1c1c1c);
    if (ODD.morseS >= len * 0.3) { ODD.morseS = 0; if (++ODD.morseI >= ODD.morseQ.length) { ODD.morseQ = null; ODD.lamp.color.setHex(0xfff1b8); ODD.morseT = 150 + Math.random() * 240; } }
  } else if (started && (ODD.morseT -= dt) <= 0) { ODD.morseQ = morseSeq('MORTO').concat(morseSeq('MORTO')); ODD.morseI = 0; ODD.morseS = 0; }
  const pl = S.pos;
  if (ODD.cursed) {
    ODD.curseT += dt;
    const d = Math.hypot(ODD.px - pl.x, ODD.pz - pl.z);
    if (d > 30 || d < 9) { const a = Math.atan2(ODD.px - pl.x, ODD.pz - pl.z); ODD.px = pl.x + Math.sin(a) * 16; ODD.pz = pl.z + Math.cos(a) * 16; }
    if (ODD.said === 0 && ODD.curseT > 25) { ODD.said = 1; feed('Surfista 0: você também está vendo ele?', true); }
    if (ODD.said === 1 && ODD.curseT > 70) { ODD.said = 2; feed('Surfista 0: não fica de costas', true); }
  } else if (!ODD.paleOn) {
    ODD.paleT -= dt;
    if (ODD.paleT <= 0) {
      ODD.paleT = 120 + Math.random() * 200;
      if (started && presetKey === 'dusk' && clock > 150 && (S.mode === 'paddle' || S.mode === 'ride' || S.mode === 'walk') && Math.random() < 0.4) {
        ODD.px = clamp(pl.x + rs(90), -BH + 30, BH - 30); ODD.pz = clamp(pl.z + 140 + Math.random() * 70, 150, Z0 - 45); ODD.paleOn = true; ODD.paleLife = 50;
      }
    }
  }
  if (ODD.paleOn) {
    const d = Math.hypot(ODD.px - pl.x, ODD.pz - pl.z);
    if (!ODD.cursed && ((ODD.paleLife -= dt) <= 0 || d < 60)) { ODD.paleOn = false; }
    else { ODD.pale.position.set(ODD.px, waterH(ODD.px, ODD.pz) + 0.02, ODD.pz); ODD.pale.rotation.set(0, Math.atan2(pl.x - ODD.px, pl.z - ODD.pz), 0); }
  }
  ODD.pale.visible = ODD.paleOn;
  if (NET.room && ODD.ghostUntil < performance.now() && Math.random() < dt / 1100) { ODD.ghostUntil = performance.now() + 4000; renderPlayers(NET.lastPeers || []); setTimeout(() => renderPlayers(NET.lastPeers || []), 4100); }
}
oddInit();
function mpNick() { let n = ''; try { n = localStorage.getItem('mare-dourada-nome') || ''; } catch (e) { } return cleanNick(n); }
async function mpStart(host, code) {
  if (MP.state !== 'idle') return;
  const nick = cleanNick(($('mpName') || {}).value) || 'Surfista';
  try { localStorage.setItem('mare-dourada-nome', nick); } catch (e) { }
  NET.nick = nick;
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!host && code.length < 4) { MP.status = 'Digite o código da sala.'; return mpRender(); }
  MP.state = 'connecting'; MP.status = 'Carregando o multiplayer…'; mpRender();
  if (!(await loadPeerJS())) { MP.state = 'idle'; MP.status = 'Não foi possível carregar o multiplayer. Confira a internet.'; return mpRender(); }
  if (host) code = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[(Math.random() * 32) | 0]).join('');
  MP.code = code; MP.status = host ? 'Criando sala…' : 'Procurando a sala ' + code + '…'; mpRender();
  const peer = host ? new Peer(MP_PREFIX + code, { config: { iceServers: MP_ICE } }) : new Peer({ config: { iceServers: MP_ICE } });
  MP.peer = peer; MP.kind = 'peer';
  peer.on('call', voiceIncoming);
  let started = false;
  const timer = setTimeout(() => { if (!started) fail('Demorou demais para conectar (15 s). Tente de novo.'); }, 15000);
  function fail(msg) { clearTimeout(timer); if (MP.room) MP.room.leave(msg); else { try { peer.destroy(); } catch (e) { } mpEnded(msg); } }
  peer.on('error', e => {
    if (!started && host && e.type === 'unavailable-id') { clearTimeout(timer); try { peer.destroy(); } catch (x) { } MP.state = 'idle'; return mpStart(true); }   // código repetido: sorteia outro
    const why = { 'peer-unavailable': 'Sala não encontrada. Confira o código.', network: 'Sem conexão com o servidor de salas.', 'server-error': 'O servidor de salas não respondeu.', 'socket-error': 'Sem conexão com o servidor de salas.', 'browser-incompatible': 'Este navegador não tem WebRTC.' }[e.type];
    if (!started || e.type === 'peer-unavailable' || e.type === 'browser-incompatible') fail(why || 'Erro de conexão: ' + e.type);
  });
  peer.on('open', () => {
    if (host) { clearTimeout(timer); started = true; }
    NET.joinedAt = host ? 0 : Date.now();   // quem cria a sala é sempre o anfitrião (relógio do mar e regras das ondas)
    const room = makePeerRoom(peer, host, code, mpEnded);
    MP.room = room;
    if (!host) room.onConnection(c => { if (c && !started) { started = true; clearTimeout(timer); MP.state = 'in'; MP.status = ''; mpRender(); } });
    else { MP.state = 'in'; MP.status = 'Sala criada! Passe o código para seus amigos.'; }
    attachRoom(room, false);
    oddRoom(code);
    mpRender();
  });
}
function mpLeave() { if (MP.room) MP.room.leave(''); else mpEnded(''); }
function mpEnded(msg) {
  voiceOff(); oddCurse(false); MP.kind = null;
  MP.room = null; MP.peer = null; MP.state = 'idle'; MP.status = msg || ''; MP.code = '';
  NET.room = null; NET.on = false; NET.isHost = true; NET.hostCfg = null; NET.hostPeer = null; NET.offSamples.length = 0; NET.joinedAt = Date.now();
  for (const p of [...NET.avatars.keys()]) dropAvatar(p);
  $('players').hidden = true;
  setNet(msg ? 'Um jogador · ' + msg : 'Um jogador · Multiplayer (P) para jogar com amigos', 'off');
  if (msg) feed(msg);
  mpRender();
}
function mpOpen(open) {
  const el = $('mp'); el.hidden = open === undefined ? !el.hidden : !open;
  if (!el.hidden) { mpRender(); if (document.pointerLockElement) document.exitPointerLock(); }
}
function mpRender() {
  const box = $('mpBody'); if (!box) return;
  box.textContent = '';
  const el = (tag, cls, txt, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; (parent || box).appendChild(e); return e; };
  const btn = (txt, fn, cls, parent) => { const b = el('button', cls || '', txt, parent); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const copy = (txt, done) => { try { navigator.clipboard.writeText(txt).then(() => { MP.status = done; mpRender(); }, () => { MP.status = txt; mpRender(); }); } catch (e) { MP.status = txt; mpRender(); } };
  const playersList = peers => {
    const ul = el('ul', 'mplist');
    for (const p of peers) {
      if (p.kind && p.kind !== 'viewer') continue;
      const me = p.isMe && p.sameTab, pr = p.presence || {};
      const li = el('li', '', undefined, ul);
      el('span', '', (me ? 'Você' : peerName(p)) + (pr.ja === 0 ? ' ★' : '') + (pr.md ? ' · mod' : '') + (pr.vo ? ' · voz' : ''), li);
      if (!me) btn(NET.muted.has(p.peer) ? 'Ouvir' : 'Silenciar', () => muteToggle(p.peer), 'mini', li);
    }
  };
  if (NET.via === 'claude' && NET.room) {
    el('p', 'note', 'Você está na sala do claude.ai: todo mundo que abriu este link (logado) está na mesma praia. Chat de texto: aperte Enter.');
    el('p', 'note', 'Salas públicas e chat de voz só no site do jogo e nos apps.');
    playersList(NET.lastPeers || NET.room.peers());
  } else if (MP.state === 'in' && MP.room) {
    const pub = MP.kind === 'pub';
    el('p', 'note', pub ? 'Sala pública: qualquer um que souber o código (ou achar na lista de salas abertas) entra.' : 'Código da sala (só entra quem tiver)');
    el('div', 'mpcode', MP.code);
    const row = el('div', 'mprow');
    btn('Copiar código', () => copy(MP.code, 'Código copiado.'), '', row);
    if (/^https?:/.test(location.protocol)) btn('Copiar convite', () => copy(location.origin + location.pathname + (pub ? '?publica=' : '?sala=') + MP.code, 'Convite copiado: quem abrir o link já cai na tela de entrar.'), '', row);
    const peers = MP.room.peers();
    el('p', 'note', 'Surfistas na sala (' + peers.length + '/' + (pub ? MQ_MAX : MP_MAX) + '):');
    playersList(peers);
    if (!pub) {
      btn(VOICE.on ? 'Desligar a voz' : 'Ligar a voz (segure V para falar)', voiceToggle);
      el('p', 'note', 'A voz liga os aparelhos direto: os amigos da sala veem o IP uns dos outros. Use só com quem você conhece.');
    } else el('p', 'note', 'Sala pública não tem voz: aqui tudo passa pelo servidor de mensagens e ninguém vê o IP de ninguém.');
    el('p', 'note', 'Chat de texto: Enter. Quem entrou primeiro (★) escolhe o tamanho e os tipos de onda para todos.');
    btn('Sair da sala', mpLeave, 'ghost');
  } else if (MP.state === 'connecting') {
    el('p', 'note', 'Conectando…');
  } else {
    const lab = el('label', 'mplabel', 'Seu nome');
    const inp = document.createElement('input'); inp.type = 'text'; inp.id = 'mpName'; inp.maxLength = 12; inp.placeholder = 'Surfista'; inp.value = NET.nick || mpNick(); lab.appendChild(inp);
    el('h3', '', 'Sala pública');
    el('p', 'note', 'Como no Gorilla Tag: você cai numa sala aberta com quem estiver jogando. Tudo passa por um servidor de mensagens, então ninguém vê o IP de ninguém. Tem chat de texto, sem voz.');
    btn('Entrar numa sala pública', () => mpPublic(''));
    const rowp = el('div', 'mprow');
    const pc = document.createElement('input'); pc.type = 'text'; pc.id = 'mpPub'; pc.maxLength = 8; pc.placeholder = 'CÓDIGO PÚBLICO'; pc.value = MP.prefillPub || ''; pc.style.textTransform = 'uppercase'; rowp.appendChild(pc);
    pc.addEventListener('keydown', e => { if (e.key === 'Enter') mpPublic(pc.value); });
    btn('Entrar', () => mpPublic(pc.value), '', rowp);
    btn('Ver salas abertas', mpBrowse, 'ghost');
    if (MP.list && MP.list.length) {
      const ul = el('ul', 'mplist');
      for (const r of MP.list) { const li = el('li', '', undefined, ul); el('span', '', r.code + ' · ' + r.n + (r.n === 1 ? ' surfista' : ' surfistas') + (r.v && r.v !== GAME_VERSION ? ' · versão ' + r.v : ''), li); btn('Entrar', () => mpPublic(r.code), 'mini', li); }
    }
    el('h3', '', 'Sala com amigos');
    el('p', 'note', 'Quem cria passa o código e os outros entram com ele. Tem chat de voz.');
    btn('Criar sala', () => mpStart(true));
    const row = el('div', 'mprow');
    const ci = document.createElement('input'); ci.type = 'text'; ci.id = 'mpCode'; ci.maxLength = 6; ci.placeholder = 'CÓDIGO'; ci.value = MP.prefill || ''; ci.style.textTransform = 'uppercase'; row.appendChild(ci);
    ci.addEventListener('keydown', e => { if (e.key === 'Enter') mpStart(false, ci.value); });
    btn('Entrar', () => mpStart(false, ci.value), '', row);
  }
  if (MP.status) el('p', 'mpstatus', MP.status);
}

/* ---------- Apps (Windows .exe e Android .apk): atualização automática ----------
   Os apps trazem uma cópia do jogo para jogar sem internet. Com internet, abrem o site do GitHub Pages, que sempre
   tem a última versão: você recebe as novidades sem baixar nada.
   - O app Android abre o site direto (e cai na cópia local se não tiver internet).
   - O .exe abre a cópia local; ela tem um arquivo app.json (que o site não tem), e é por ele que o jogo sabe que
     está dentro do app e pula para o site quando ele responde. Antes isso dependia de "?app=exe" na URL, que o
     .exe podia perder: aí ele ficava para sempre na cópia velha.
   - O endereço do site leva "&t=hora" para o app não reaproveitar a página guardada (até 10 min velha).
   - Se sair um app novo (APK/EXE), aparece um aviso com o link da release.
   A versão e de onde o jogo está rodando aparecem no menu de Configurações. */
const GAME_VERSION = '2.1.0';
const APP_SITE = 'https://heitorcoser.github.io/mare-dourada/';
const APP_INFO = { version: GAME_VERSION, where: 'site' };
function showVersion() { const el = document.getElementById('verInfo'); if (el) el.textContent = 'Versão ' + APP_INFO.version + ' · ' + APP_INFO.where; }
(function appShell() {
  const qs = new URLSearchParams(location.search);
  const app = qs.get('app'), onSite = location.hostname === 'heitorcoser.github.io';
  APP_INFO.where = onSite ? (app ? 'app ' + (app === 'apk' ? 'Android' : 'Windows') + ', atualizado pelo site' : 'site') : 'cópia local';
  showVersion();
  const goSite = (a, shell) => location.replace(APP_SITE + '?app=' + a + '&shell=' + encodeURIComponent(shell || GAME_VERSION) + '&t=' + Date.now());
  if (!onSite) {
    const tryOnline = (a, shell) => {
      if (!navigator.onLine) return;
      const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      if (ctl) setTimeout(() => ctl.abort(), 4000);
      fetch(APP_SITE + 'version.json?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(r => r.ok ? r.json() : null).then(j => { if (j && j.version) goSite(a, shell); }).catch(() => { });
    };
    if (app === 'exe' || app === 'apk') tryOnline(app, qs.get('shell'));     // compatível com os apps antigos
    else fetch('app.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(info => {
      if (!info || !info.app) return;
      APP_INFO.where = 'app ' + (info.app === 'apk' ? 'Android' : 'Windows') + ', cópia local (sem internet)'; showVersion();
      tryOnline(info.app, info.shell);
    }).catch(() => { });
    return;
  }
  const shell = qs.get('shell');
  if (!app || !shell) return;
  const newer = (x0, y0) => { const x = x0.split('.').map(Number), y = y0.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  fetch('https://api.github.com/repos/Heitorcoser/mare-dourada/releases/latest').then(r => r.json()).then(j => {
    const tag = String(j.tag_name || '').replace(/^v/, '');
    if (!tag || !newer(tag, shell)) return;
    const file = app === 'apk' ? 'MareDourada.apk' : 'MareDourada-win64.exe';
    const asset = (j.assets || []).find(x => x.name === file);
    const box = document.createElement('a');
    box.href = asset ? asset.browser_download_url : j.html_url; box.target = '_blank'; box.rel = 'noopener';
    box.textContent = 'App novo (v' + tag + ') disponível · toque para baixar';
    box.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:50;' +
      'padding:9px 16px;border-radius:999px;background:#2fd0bc;color:#0f2230;font:700 13px system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.35)';
    document.body.appendChild(box); setTimeout(() => box.remove(), 20000);
  }).catch(() => { });
})();

netConnect();
requestAnimationFrame(frame);
})();
