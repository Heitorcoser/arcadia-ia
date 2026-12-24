/* =====================================================================
   BALL FIGHT · as bolas. Todas são criações originais: temas de anime,
   desenho, jogos e coisas aleatórias, sem personagens de outras obras.
   ===================================================================== */
(function () {
'use strict';
const BF = window.BF;
const { rnd, clamp } = BF.u;
const L = 1000;
const ang = (W, b, H) => H.angAlvo(W, b);
const auto = (b, dt, nome, intervalo, fn) => { b.extra[nome] = (b.extra[nome] || 0) + dt; if (b.extra[nome] >= intervalo) { b.extra[nome] = 0; fn(); } };
const leque = (W, b, H, n, abertura, o, a0) => { const a = a0 == null ? ang(W, b, H) : a0; for (let i = 0; i < n; i++) H.proj(W, b, Object.assign({}, o, { a: a + (n > 1 ? (i / (n - 1) - .5) * abertura : 0) })); };
const pontoNaArena = (x, y, m = 60) => [clamp(x, m, L - m), clamp(y, m, L - m)];
const RAIN = ['#ff4d4d', '#ff9f1c', '#ffe94d', '#5ef38c', '#4cc9f0', '#7b6cff', '#ff4fd8'];

const B = [];
const def = o => B.push(o);
function BF_RASTRO_CRISTAL() { // a Asa de Cristal deixa cristais no rasante
  const d = B[B.length - 1], velho = d.tick;
  d.tick = (W, b, H, dt) => { velho(W, b, H, dt); if (b.extra.rastroCristal > 0) { b.extra.rastroCristal -= dt; auto(b, dt, 'rc', .07, () => H.efx(W, b, { vis: 'cristais', x: b.x, y: b.y, r: 34, dur: 1.6, dano: 2.5, tick: .4, cor: '#ff3b55' })); } };
}

/* ======================= COMUNS ======================= */
def({ id: 'lamina', nome: 'Lâmina', raridade: 'comum', inicial: true, tema: 'Clássica', cor: '#4f8cff', cor2: '#1d3f99', deco: 'faixa',
  desc: 'A bola de todo começo. Simples, valente e cada vez mais afiada.',
  passiva: 'Cada acerto da espada aumenta o dano dela.',
  armas: [{ tipo: 'espada', dano: 7.5, cresce: { dano: .8 } }], dashDano: 6,
  hab: [{ id: 'investida', nome: 'Investida', icone: 'seta', cd: 6, ia: 'perto', iaD: 280, desc: 'Avança na direção do inimigo e bate com o corpo.', fx: (W, b, H) => H.dash(W, b, ang(W, b, H), 950, .35) }] });

def({ id: 'marreta', nome: 'Marreta', raridade: 'comum', tema: 'Clássica', cor: '#ff8c42', cor2: '#a3410b', deco: 'capacete', hp: 128, massa: 1.5, vel: 300,
  desc: 'Lenta, pesada e muito barulhenta.',
  passiva: 'O martelo empurra o inimigo para longe.',
  armas: [{ tipo: 'martelo', dano: 10, w: 2.7 }],
  hab: [{ id: 'tremor', nome: 'Tremor', icone: 'onda', cd: 8, ia: 'perto', iaD: 150, desc: 'Bate no chão: dano e lentidão em volta.', fx: (W, b, H) => { H.area(W, b, b.x, b.y, 175, 11, '#ffb36b', { empurra: 520, status: 'lento', dur: 1 }); H.ev(W, 'tremer', 14); H.ev(W, 'som', 'explo'); } }] });

def({ id: 'arqueira', nome: 'Arqueira', raridade: 'comum', tema: 'Fantasia', cor: '#7bd389', cor2: '#2d6a4f', deco: 'capuz',
  desc: 'Nunca chega perto. Nem precisa.',
  passiva: 'Atira flechas sozinha. A cada 5 acertos, uma flecha a mais por disparo (até 3).',
  tick: (W, b, H, dt) => auto(b, dt, 'arco', 1.6, () => { const n = Math.min(3, 1 + Math.floor(b.acertos / 5)); leque(W, b, H, n, .35, { vis: 'flecha', vel: 760, r: 7, dano: 3.2, cor: '#d8ffd8', aoAcertar: () => { b.acertos++; } }); H.ev(W, 'som', 'tiro'); }),
  hab: [{ id: 'chuva', nome: 'Chuva de Flechas', icone: 'flecha', cd: 11, desc: 'Oito flechas chovem de todos os lados.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; for (let i = 0; i < 8; i++) H.depois(W, i * .07, () => { const a = rnd(0, 6.28), x = 500 + Math.cos(a) * 700, y = 500 + Math.sin(a) * 700; const [px, py] = pontoNaArena(x, y, 12); H.proj(W, b, { vis: 'flecha', x: px, y: py, a: Math.atan2(o.y - py + rnd(-50, 50), o.x - px + rnd(-50, 50)), vel: 900, r: 7, dano: 2.6, cor: '#eaffd0', atravessa: true, vida: 1.6 }); }); } }] });

def({ id: 'ourico', nome: 'Ouriço', raridade: 'comum', tema: 'Bicho', cor: '#a26bff', cor2: '#4a1e9e', deco: 'espinhos',
  desc: 'Abraço não é uma opção.',
  passiva: 'Encostar no Ouriço machuca.',
  contato: (W, b, o, H) => H.dano(W, o, 4, b),
  hab: [{ id: 'eriçar', nome: 'Eriçar', icone: 'estrela', cd: 9, ia: 'perto', iaD: 240, desc: 'Os espinhos crescem, ele acelera e dispara oito espinhos.', fx: (W, b, H) => { b.st.espinhos = 3; b.st.espinhosV = 11; b.st.rapido = 3; for (let i = 0; i < 8; i++) H.proj(W, b, { vis: 'espinho', a: i / 8 * 6.283, vel: 620, r: 6, dano: 5, cor: '#e2ccff' }); } }] });

def({ id: 'pato', nome: 'Pato de Borracha', raridade: 'comum', tema: 'Aleatória', cor: '#ffd23f', cor2: '#d98e04', deco: 'bico', hp: 125,
  aoSofrer: (W, b, f, q, H) => { if (f && f !== b && Math.random() < .15) { H.status(W, f, 'atord', .5); H.ev(W, 'som', 'quack'); } },
  desc: 'Quack. Só isso. Quack.',
  passiva: 'Com menos da metade da vida, fica menor e mais rápido. Às vezes grasna quando apanha e atordoa quem bateu.',
  armas: [{ tipo: 'garra', dano: 5.5, len: 40, larg: 18 }],
  tick: (W, b, H) => { if (b.hp < b.hpMax / 2 && !b.extra.mini) { b.extra.mini = 1; b.r *= .82; b.v0 *= 1.25; H.ev(W, 'txt', b.x, b.y - b.r - 20, 'QUACK!', '#ffe066'); } },
  hab: [{ id: 'grasnado', nome: 'Grasnado', icone: 'onda', cd: 7, ia: 'perto', iaD: 210, som: 'quack', desc: 'Uma onda sonora que atordoa quem estiver perto.', fx: (W, b, H) => { H.efx(W, b, { vis: 'onda', r: 30, dur: .45, cor: '#fff3a0', status: 'atord', statusDur: 1, dano: 8, tick: 9, atualiza: (W, e) => { e.r = 30 + e.t / e.dur * 220; } }); H.ev(W, 'som', 'quack'); } }] });

def({ id: 'lanceiro', nome: 'Lanceiro', raridade: 'comum', tema: 'Clássica', cor: '#5ad1e6', cor2: '#13707f', deco: 'elmo',
  desc: 'Mantém todo mundo a uma lança de distância.',
  passiva: 'A lança fica mais comprida a cada acerto.',
  armas: [{ tipo: 'lanca', dano: 6.5, w: 2.9, cresce: { len: 6, max: 80, dano: .3 } }],
  hab: [{ id: 'estocada', nome: 'Estocada', icone: 'seta', cd: 7, ia: 'perto', iaD: 260, desc: 'A lança dobra de tamanho e ele avança.', fx: (W, b, H) => { const ar = b.armas[0]; ar.ganho += 70; H.depois(W, 1.3, () => { ar.ganho = Math.max(0, ar.ganho - 70); }); ar.a = ang(W, b, H); H.dash(W, b, ar.a, 800, .3); } }] });

/* ======================= RARAS ======================= */
def({ id: 'serra', nome: 'Serra Rubra', raridade: 'raro', tema: 'Máquina', cor: '#ff3b4f', cor2: '#7a0a18', deco: 'parafusos', roubo: .35, hp: 110,
  desc: 'Gira, corta e se cura com cada pedacinho.',
  passiva: 'Recupera 35% do dano que causa.',
  armas: [{ tipo: 'serra', dano: 4.6 }],
  hab: [
    { id: 'furia', nome: 'Fúria Giratória', icone: 'tornado', cd: 10, ia: 'perto', iaD: 200, desc: 'A serra gira três vezes mais rápido.', fx: (W, b) => { b.st.giro = 3; b.st.giroV = 3; } },
    { id: 'bumerangue', nome: 'Serra Bumerangue', icone: 'serra', cd: 8, ia: 'longe', iaD: 140, desc: 'Arremessa uma serra que vai e volta.', fx: (W, b, H) => H.proj(W, b, { vis: 'serra', vel: 640, r: 18, dano: 7.5, bumerangue: .55, multi: true, hitCd: .3, vida: 2.6, gira: 22, grande: true, atravessa: true }) }
  ] });

def({ id: 'ninja', nome: 'Sombra Ninja', raridade: 'raro', tema: 'Anime', cor: '#3a3f58', cor2: '#0e1020', cor3: '#ff3d6e', deco: 'mascara',
  desc: 'Você vê a sombra. A bola já passou.',
  passiva: 'Joga kunais sozinha.',
  tick: (W, b, H, dt) => auto(b, dt, 'kunai', 1.9, () => { leque(W, b, H, 2, .25, { vis: 'kunai', vel: 820, r: 6, dano: 3, cor: '#ff3d6e' }); H.ev(W, 'som', 'tiro'); }),
  hab: [
    { id: 'clones', nome: 'Clones das Sombras', icone: 'ninja', cd: 14, desc: 'Dois clones caçam o inimigo por 4 segundos.', fx: (W, b, H) => { for (let i = 0; i < 2; i++) H.proj(W, b, { vis: 'clone', a: ang(W, b, H) + (i ? 1.2 : -1.2), vel: 430, r: 30, dano: 5, guiado: 3.2, multi: true, hitCd: .55, vida: 4, quica: 20, grande: true, cor: '#ff3d6e', clone: b.def }); } },
    { id: 'fumaca', nome: 'Bomba de Fumaça', icone: 'olho', cd: 10, ia: 'defesa', desc: 'Some na fumaça e reaparece longe, invisível.', fx: (W, b, H) => { H.ev(W, 'fumaca', b.x, b.y); H.tp(W, b, rnd(120, 880), rnd(120, 880)); b.st.invis = 2.2; b.st.invul = .5; } }
  ] });

def({ id: 'bigorna', nome: 'Bigorna', raridade: 'raro', tema: 'Desenho', cor: '#7d8597', cor2: '#2b2f3a', deco: 'rebites', massa: 1.7, hp: 110, vel: 300, dashDano: 10,
  desc: 'Física de desenho animado: tudo cai do céu na hora certa.',
  passiva: 'Pesada: empurra as outras bolas e quase não é empurrada.',
  contato: (W, b, o, H) => { if (Math.hypot(b.vx, b.vy) > 380) H.dano(W, o, 4, b); },
  hab: [
    { id: 'ceu', nome: 'Bigorna do Céu', icone: 'martelo', cd: 8, desc: 'Marca o chão e uma bigorna gigante despenca.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const x = o.x + o.vx * .5, y = o.y + o.vy * .5; const [px, py] = pontoNaArena(x, y); H.efx(W, b, { vis: 'marca', x: px, y: py, r: 105, dur: .75, cor: '#ffd23f' }); H.proj(W, b, { vis: 'bigorna', x: px, y: py, vx: 0, vy: 0, r: 60, cai: .75, dano: 0, grande: true, aoFim: (W, p, H) => { H.area(W, b, p.x, p.y, 110, 18, '#cfd4dd', { status: 'atord', dur: 1, empurra: 300 }); H.ev(W, 'tremer', 18); H.ev(W, 'som', 'explo'); H.ev(W, 'poeira', p.x, p.y); } }); } },
    { id: 'esmagar', nome: 'Esmagar', icone: 'punho', cd: 9, ia: 'perto', iaD: 300, desc: 'Se joga no inimigo com tudo.', fx: (W, b, H) => H.dash(W, b, ang(W, b, H), 1000, .4) }
  ] });

def({ id: 'dinamite', nome: 'Dinamite', raridade: 'raro', tema: 'Desenho', cor: '#e63946', cor2: '#7c0f18', deco: 'pavio', hp: 110,
  desc: 'Tem pavio curto. Literalmente.',
  passiva: 'Quando morre, explode.',
  aoSofrer: (W, b, f, q, H) => { if (b.hp <= 0 && !b.extra.boom) { b.extra.boom = 1; H.area(W, b, b.x, b.y, 170, 14, '#ffb703'); H.ev(W, 'som', 'explo'); } },
  hab: [
    { id: 'pavio', nome: 'Pavio Curto', icone: 'bomba', cd: 4, desc: 'Joga uma bomba que quica e explode.', fx: (W, b, H) => H.proj(W, b, { vis: 'bomba', vel: 470, r: 13, dano: 0, quica: 3, vida: 1.3, grande: true, gira: 6, cor: '#ffb703', aoFim: (W, p, H) => { H.area(W, b, p.x, p.y, 125, 13, '#ffb703', { empurra: 380 }); H.ev(W, 'som', 'explo'); H.ev(W, 'tremer', 10); } }) },
    { id: 'kabum', nome: 'KABUM!', icone: 'explosao', cd: 14, ia: 'perto', iaD: 120, desc: 'Explode tudo em volta. Machuca ela também.', fx: (W, b, H) => { H.area(W, b, b.x, b.y, 210, 20, '#ff5400', { empurra: 700 }); H.dano(W, b, 8, null, { puro: true, cor: '#ff5400' }); H.ev(W, 'tremer', 22); H.ev(W, 'som', 'explo'); H.ev(W, 'flash', '#ffd8a0', .35); } }
  ] });

def({ id: 'ossudo', nome: 'Ossudo', raridade: 'raro', tema: 'Terror', cor: '#f1f1e6', cor2: '#8d8d7d', deco: 'cranio',
  desc: 'Esqueleto de bola. Não pergunte como.',
  passiva: 'Joga ossos que voltam como bumerangue.',
  tick: (W, b, H, dt) => auto(b, dt, 'osso', 1.9, () => H.proj(W, b, { vis: 'osso', vel: 560, r: 10, dano: 5.5, bumerangue: .5, multi: true, hitCd: .4, vida: 2.2, gira: 14, cor: '#ffffff', atravessa: true })),
  hab: [
    { id: 'muralha', nome: 'Muralha de Ossos', icone: 'osso', cd: 11, desc: 'Uma linha de ossos atravessa a arena onde o inimigo está.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const a = Math.atan2(o.vy, o.vx) + Math.PI / 2; H.efx(W, b, { vis: 'parede', x: o.x - Math.cos(a) * 600, y: o.y - Math.sin(a) * 600, a, len: 1200, larg: 30, dano: 8, tick: .5, atraso: .45, dur: 1.7, cor: '#ffffff' }); } },
    { id: 'saltitantes', nome: 'Ossos Saltitantes', icone: 'osso', cd: 7, desc: 'Seis ossos que quicam nas paredes.', fx: (W, b, H) => leque(W, b, H, 6, 1.6, { vis: 'osso', vel: 620, r: 9, dano: 3.5, quica: 3, gira: 16, vida: 2.5, cor: '#ffffff' }) }
  ] });

def({ id: 'pixel', nome: 'Pixel', raridade: 'raro', tema: 'Jogos', cor: '#00d26a', cor2: '#00602f', deco: 'pixel',
  desc: 'Veio de um fliperama de 1983 e nunca mais voltou.',
  passiva: 'Atira pixels quadrados sozinho.',
  tick: (W, b, H, dt) => auto(b, dt, 'pix', .9, () => { H.proj(W, b, { vis: 'pixel', vel: 700, r: 7, dano: 3, cor: '#a7ffcb' }); H.ev(W, 'som', 'tiro'); }),
  hab: [
    { id: 'powerup', nome: 'Power-Up', icone: 'pixel', cd: 15, desc: 'Fica gigante e mais forte por 5 segundos.', fx: (W, b, H) => { b.escala = 1.5; b.st.furia = 5; b.st.furiaV = 1.3; H.ev(W, 'brilho', b.x, b.y, b.r * 3, '#a7ffcb'); H.depois(W, 5, () => { b.escala = 1; }); } },
    { id: 'vida', nome: 'Vida Extra', icone: 'cura', cd: 14, ia: 'ferido', som: 'cura', desc: 'Recupera 16 de vida.', fx: (W, b, H) => H.cura(W, b, 16) }
  ] });

def({ id: 'abacaxi', nome: 'Abacaxi', raridade: 'raro', tema: 'Aleatória', cor: '#ffc93c', cor2: '#c77d00', deco: 'folhas',
  desc: 'Ácido, espinhoso e com uma coroa de folhas.',
  passiva: 'A casca machuca quem encosta.',
  contato: (W, b, o, H) => H.dano(W, o, 4.5, b),
  hab: [
    { id: 'suco', nome: 'Suco Ácido', icone: 'gota', cd: 9, desc: 'Joga uma poça ácida que machuca e deixa lento.', fx: (W, b, H) => H.proj(W, b, { vis: 'gota', vel: 520, r: 12, dano: 4, cor: '#d4ff3a', grande: true, aoFim: (W, p, H) => H.efx(W, b, { vis: 'zona', x: p.x, y: p.y, r: 95, dur: 4, dano: 3.2, tick: .35, status: 'lento', statusDur: .5, cor: '#c6ff3a' }) }) },
    { id: 'rodopio', nome: 'Rodopio', icone: 'tornado', cd: 8, ia: 'perto', iaD: 260, desc: 'Gira mais rápido com a casca eriçada.', fx: (W, b) => { b.st.rapido = 2.5; b.st.espinhos = 2.5; b.st.espinhosV = 9; } }
  ] });

/* ======================= ÉPICAS ======================= */
def({ id: 'samurai', nome: 'Samurai do Vento', raridade: 'epico', tema: 'Anime', cor: '#e0e7ff', cor2: '#3f51d9', cor3: '#ff4d6d', deco: 'rabo',
  desc: 'Corta o vento antes de cortar você.',
  passiva: 'A katana gira mais rápido a cada acerto.',
  armas: [{ tipo: 'katana', cresce: { w: .12, maxW: 7 } }],
  hab: [
    { id: 'vento', nome: 'Corte de Vento', icone: 'vento', cd: 6, ia: 'longe', iaD: 120, desc: 'Uma lâmina de vento corta a arena inteira.', fx: (W, b, H) => H.proj(W, b, { vis: 'vento', vel: 950, r: 26, dano: 7.5, multi: true, hitCd: 1, atravessa: true, vida: 1.4, grande: true, cor: '#cfe0ff' }) },
    { id: 'saque', nome: 'Saque Relâmpago', icone: 'espada', cd: 15, ia: 'perto', iaD: 320, desc: 'Para, mira e atravessa o inimigo num corte só.', fx: (W, b, H) => { b.st.cong = .45; b.st.invul = .9; H.ev(W, 'brilho', b.x, b.y, 90, '#ffffff'); H.depois(W, .45, () => { const o = H.alvo(W, b); if (!o || !b.vivo) return; const a = Math.atan2(o.y - b.y, o.x - b.x); const x0 = b.x, y0 = b.y; H.tp(W, b, o.x + Math.cos(a) * (o.r + b.r + 60), o.y + Math.sin(a) * (o.r + b.r + 60)); H.efx(W, b, { vis: 'corte', x: x0, y: y0, a, len: Math.hypot(b.x - x0, b.y - y0), larg: 50, dano: 24, tick: 9, dur: .35, cor: '#ffffff' }); H.ev(W, 'flash', '#ffffff', .25); H.ev(W, 'som', 'hitForte'); }); } },
    { id: 'milcortes', nome: 'Mil Cortes', icone: 'espada', ult: true, desc: 'Oito cortes cruzam o inimigo em um segundo.', fx: (W, b, H) => { for (let i = 0; i < 8; i++) H.depois(W, .12 * i, () => { const o = H.alvo(W, b, true); if (!o) return; const a = rnd(0, 6.28); H.efx(W, b, { vis: 'corte', x: o.x - Math.cos(a) * 160, y: o.y - Math.sin(a) * 160, a, len: 320, larg: 34, dano: 5.5, tick: 9, dur: .25, cor: i % 2 ? '#ffffff' : '#ff4d6d' }); H.ev(W, 'som', 'clash'); }); } }
  ] });

def({ id: 'ki', nome: 'Guerreiro de Ki', raridade: 'epico', tema: 'Anime', cor: '#ffb703', cor2: '#d62828', deco: 'cabelo',
  desc: 'Grita, brilha e solta energia pelas mãos.',
  passiva: 'Com a aura acesa, causa 40% a mais de dano.',
  armas: [{ tipo: 'cetro', len: 26, larg: 18, cab: 12, dano: 5, w: 4 }],
  hab: [
    { id: 'rajada', nome: 'Rajada de Ki', icone: 'orbe', cd: 4, desc: 'Três bolas de energia em sequência.', fx: (W, b, H) => { for (let i = 0; i < 3; i++) H.depois(W, i * .12, () => { if (b.vivo) H.proj(W, b, { vis: 'ki', vel: 780, r: 11, dano: 5.5, cor: '#ffe066' }); H.ev(W, 'som', 'tiro'); }); } },
    { id: 'aura', nome: 'Aura Dourada', icone: 'fogo', cd: 16, desc: 'Aura de energia: mais dano e mais velocidade por 5 segundos.', fx: (W, b, H) => { b.st.furia = 5; b.st.furiaV = 1.4; b.st.aura = 5; H.ev(W, 'brilho', b.x, b.y, 160, '#ffd166'); } },
    { id: 'canhao', nome: 'Canhão de Energia', icone: 'feixe', ult: true, som: 'feixe', desc: 'Carrega e dispara um raio de energia gigante.', fx: (W, b, H) => { b.st.cong = .55; H.efx(W, b, { vis: 'carga', r: 70, dur: .55, cor: '#ffe066' }); H.efx(W, b, { vis: 'feixe', a: ang(W, b, H), len: 1500, larg: 80, dano: 3.8, tick: .08, atraso: .55, dur: 2.2, segue: true, mira: 1.1, cor: '#ffd166' }); H.depois(W, .55, () => { H.ev(W, 'som', 'feixe'); H.ev(W, 'flash', '#fff2c2', .2); }); } }
  ] });

def({ id: 'gelo', nome: 'Mago do Gelo', raridade: 'epico', tema: 'Fantasia', cor: '#9be7ff', cor2: '#1f6fae', deco: 'chapeu', hp: 108,
  desc: 'Congela primeiro, pergunta depois.',
  passiva: 'Inimigos congelados levam 15% a mais de dano.',
  armas: [{ tipo: 'cetro', efeito: (W, a, c, H) => { if (Math.random() < .25) H.status(W, c, 'lento', 1); } }],
  hab: [
    { id: 'estilhacos', nome: 'Estilhaços', icone: 'gelo', cd: 6, som: 'gelo', desc: 'Cinco cristais que deixam lento.', fx: (W, b, H) => leque(W, b, H, 5, .7, { vis: 'estilhaco', vel: 720, r: 8, dano: 5, status: 'lento', statusDur: 1, cor: '#d6f6ff' }) },
    { id: 'prisao', nome: 'Prisão de Gelo', icone: 'gelo', cd: 11, desc: 'Uma esfera que persegue e congela o inimigo.', fx: (W, b, H) => H.proj(W, b, { vis: 'gelo', vel: 420, r: 18, dano: 6, guiado: 2.6, vida: 3.5, status: 'cong', statusDur: 1.4, grande: true, cor: '#bdf3ff' }) },
    { id: 'nevasca', nome: 'Nevasca Eterna', icone: 'gelo', ult: true, desc: 'A arena inteira vira uma nevasca cortante.', fx: (W, b, H) => H.efx(W, b, { vis: 'nevasca', x: 500, y: 500, r: 760, dur: 4.5, dano: 1.4, tick: .25, status: 'lento', statusDur: .4, cor: '#e0f8ff' }) }
  ] });

def({ id: 'relampago', nome: 'Relâmpago', raridade: 'epico', tema: 'Elemento', cor: '#ffe94d', cor2: '#6a3df0', deco: 'raios',
  desc: 'Não cai duas vezes no mesmo lugar. Cai dez.',
  passiva: 'Solta faíscas sozinho em quem estiver perto.',
  tick: (W, b, H, dt) => auto(b, dt, 'zap', 1.7, () => { const o = H.alvo(W, b); if (o && Math.hypot(o.x - b.x, o.y - b.y) < 420) { H.ev(W, 'raio', b.x, b.y, o.x, o.y, '#fff27a'); H.dano(W, o, 4, b, { cor: '#fff27a' }); H.ev(W, 'som', 'raio'); } }),
  hab: [
    { id: 'passo', nome: 'Passo Relâmpago', icone: 'raio', cd: 7, desc: 'Teleporta para trás do inimigo e dá um choque.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const a = Math.atan2(o.vy, o.vx) + Math.PI; H.ev(W, 'raio', b.x, b.y, o.x - Math.cos(a) * -90, o.y, '#fff27a'); H.tp(W, b, o.x + Math.cos(a) * (o.r + b.r + 20), o.y + Math.sin(a) * (o.r + b.r + 20)); H.area(W, b, o.x, o.y, 40, 9, '#fff27a', { status: 'atord', dur: .4 }); H.ev(W, 'som', 'raio'); } },
    { id: 'tempestade', nome: 'Tempestade', icone: 'raio', ult: true, desc: 'Doze raios caem em cima do inimigo.', fx: (W, b, H) => { H.ev(W, 'flash', '#3b2a80', .5); for (let i = 0; i < 12; i++) H.depois(W, .1 + i * .22, () => { const o = H.alvo(W, b, true); if (!o) return; const x = o.x + rnd(-40, 40), y = o.y + rnd(-40, 40); H.ev(W, 'raioCeu', x, y, '#fff27a'); H.area(W, b, x, y, 70, 7, '#fff27a', { status: 'atord', dur: .25 }); H.ev(W, 'som', 'raio'); }); } }
  ] });

def({ id: 'caracal', nome: 'Caracal', raridade: 'epico', tema: 'Bicho', cor: '#d9a066', cor2: '#7a4b22', deco: 'orelhas',
  desc: 'Orelhas pontudas, cara de bravo e nenhuma paciência.',
  passiva: 'Duas garras que giram em sentidos opostos.',
  armas: [{ tipo: 'garra' }, { tipo: 'garra', off: Math.PI }],
  hab: [
    { id: 'arranhao', nome: 'Arranhão Triplo', icone: 'garra', cd: 6, ia: 'perto', iaD: 170, desc: 'Três arranhões rápidos no inimigo.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; for (let i = 0; i < 3; i++) H.depois(W, i * .1, () => { const a = ang(W, b, H) + Math.PI / 2 + (i - 1) * .3; H.efx(W, b, { vis: 'corte', x: o.x - Math.cos(a) * 80 + (i - 1) * 12, y: o.y - Math.sin(a) * 80, a, len: 160, larg: 22, dano: 6, tick: 9, dur: .22, cor: '#ffd3a0' }); }); } },
    { id: 'rugido', nome: 'Rugido', icone: 'onda', cd: 12, desc: 'Empurra e silencia quem estiver perto.', fx: (W, b, H) => { H.efx(W, b, { vis: 'onda', r: 30, dur: .5, cor: '#ffcf8a', status: 'silencio', statusDur: 1.6, empurra: 600, tick: 9, atualiza: (W, e) => { e.r = 30 + e.t / e.dur * 260; } }); H.ev(W, 'tremer', 10); } },
    { id: 'furiafelina', nome: 'Fúria Felina', icone: 'garra', ult: true, desc: 'Seis segundos de pura raiva: mais dano, velocidade e garras turbinadas.', fx: (W, b, H) => { b.st.furia = 6; b.st.furiaV = 1.5; b.st.rapido = 6; b.st.giro = 6; b.st.giroV = 2.2; b.st.aura = 6; } }
  ] });

def({ id: 'vampira', nome: 'Vampira', raridade: 'epico', tema: 'Terror', cor: '#b5179e', cor2: '#3c0a3a', deco: 'presas', roubo: .22,
  desc: 'Elegante, noturna e sempre com sede.',
  passiva: 'Recupera 22% do dano que causa.',
  armas: [{ tipo: 'foice' }],
  hab: [
    { id: 'morcegos', nome: 'Enxame de Morcegos', icone: 'morcego', cd: 12, desc: 'Seis morcegos caçam o inimigo.', fx: (W, b, H) => { for (let i = 0; i < 6; i++) H.proj(W, b, { vis: 'morcego', a: i / 6 * 6.283, vel: 380, r: 10, dano: 4, guiado: 4, vida: 3.5, quica: 5, cor: '#ff5ccd' }); } },
    { id: 'sede', nome: 'Sede de Sangue', icone: 'gota', cd: 14, ia: 'ferido', desc: 'Por 5 segundos, cura mais com cada golpe.', fx: (W, b, H) => { b.st.sede = 5; b.st.aura = 5; H.ev(W, 'brilho', b.x, b.y, 120, '#ff3d6e'); } },
    { id: 'lua', nome: 'Lua de Sangue', icone: 'lua', ult: true, desc: 'A lua fica vermelha e suga a vida dos inimigos.', fx: (W, b, H) => H.efx(W, b, { vis: 'lua', x: 500, y: 500, r: 760, dur: 4, dano: 2.2, tick: .3, cor: '#ff2a55', aoTocar: (W, e, c, H) => H.cura(W, b, 1.6) }) }
  ] });

def({ id: 'mecha', nome: 'Mecha Titã', raridade: 'epico', tema: 'Anime', cor: '#adb5bd', cor2: '#3d444b', cor3: '#00e5ff', deco: 'visor', massa: 1.4, hp: 108, vel: 300,
  desc: 'Um robô gigante pilotado por alguém muito confiante.',
  passiva: 'Blindado: recebe 10% a menos de dano.',
  reducao: () => .9,
  armas: [{ tipo: 'cetro', len: 40, larg: 16, cab: 16, dano: 7, w: 2.6 }],
  hab: [
    { id: 'misseis', nome: 'Salva de Mísseis', icone: 'missil', cd: 9, desc: 'Seis mísseis teleguiados.', fx: (W, b, H) => { for (let i = 0; i < 6; i++) H.depois(W, i * .08, () => { if (b.vivo) H.proj(W, b, { vis: 'missil', a: ang(W, b, H) + rnd(-1.6, 1.6), vel: 520, r: 8, dano: 4.5, guiado: 3, acel: .4, vida: 3, cor: '#00e5ff', aoFim: (W, p) => H.ev(W, 'explo', p.x, p.y, 40, '#ff9f1c') }); H.ev(W, 'som', 'tiro'); }); } },
    { id: 'escudo', nome: 'Escudo de Energia', icone: 'escudo', cd: 12, ia: 'defesa', desc: 'Um escudo que segura 22 de dano.', fx: (W, b) => { b.st.escudo = 4; b.st.escudoV = 22; } },
    { id: 'laser', nome: 'Laser Varredor', icone: 'feixe', ult: true, som: 'feixe', desc: 'Dois lasers giram e varrem a arena.', fx: (W, b, H) => { const a = ang(W, b, H); for (const off of [0, Math.PI]) H.efx(W, b, { vis: 'feixe', a: a + off, len: 1400, larg: 34, dano: 3, tick: .1, dur: 2.4, segue: true, giro: 2.6, atraso: .3, cor: '#00e5ff' }); } }
  ] });

/* ======================= LENDÁRIAS ======================= */
def({ id: 'dragao', nome: 'Dragão Solar', raridade: 'lendario', tema: 'Fantasia', cor: '#ff7b00', cor2: '#9d0208', cor3: '#ffd166', deco: 'asas', hp: 100,
  desc: 'Nasceu dentro de uma estrela e achou pequeno.',
  passiva: 'As garras e os projéteis dele podem incendiar.',
  armas: [{ tipo: 'garra', cd: .34, efeito: (W, a, c, H) => { if (Math.random() < .35) H.status(W, c, 'queima', 1.5, 1.6); } }],
  aoCausar: (W, b, alvo, q, H, opt) => { if (opt.proj) H.status(W, alvo, 'queima', 1.2, 1.6); },
  hab: [
    { id: 'sopro', nome: 'Sopro Solar', icone: 'fogo', cd: 7, som: 'feixe', desc: 'Um jato de fogo que segue o inimigo.', fx: (W, b, H) => H.efx(W, b, { vis: 'fogo', a: ang(W, b, H), len: 460, larg: 95, dano: 1.3, tick: .1, dur: 1.3, segue: true, mira: 2.2, status: 'queima', statusDur: 2, statusV: 2, cor: '#ff7b00' }) },
    { id: 'meteoros', nome: 'Chuva de Meteoros', icone: 'meteoro', cd: 12, desc: 'Seis meteoros caem perto do inimigo.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; for (let i = 0; i < 6; i++) H.depois(W, i * .18, () => { const [x, y] = pontoNaArena(o.x + rnd(-130, 130), o.y + rnd(-130, 130)); H.efx(W, b, { vis: 'marca', x, y, r: 80, dur: .6, cor: '#ff7b00' }); H.proj(W, b, { vis: 'meteoro', x, y, vx: 0, vy: 0, r: 40, cai: .6, dano: 0, grande: true, aoFim: (W, p, H) => { H.area(W, b, p.x, p.y, 85, 7, '#ff7b00', { status: 'queima', dur: 2, val: 2 }); H.ev(W, 'tremer', 8); H.ev(W, 'som', 'explo'); } }); }); } },
    { id: 'asasfogo', nome: 'Asas de Fogo', icone: 'asas', ult: true, desc: 'Três rasantes em chamas, deixando fogo pelo caminho.', fx: (W, b, H) => { b.extra.rastroFogo = 1.6; for (let i = 0; i < 3; i++) H.depois(W, i * .5, () => { if (b.vivo) { H.dash(W, b, ang(W, b, H), 1150, .38); b.st.invul = .4; } }); } }
  ],
  dashDano: 13,
  tick: (W, b, H, dt) => { if (b.extra.rastroFogo > 0) { b.extra.rastroFogo -= dt; auto(b, dt, 'rf', .07, () => H.efx(W, b, { vis: 'chama', x: b.x, y: b.y, r: 42, dur: 1.8, dano: 1.2, tick: .3, status: 'queima', statusDur: 1.5, statusV: 2, cor: '#ff7b00' })); } } });

def({ id: 'serafim', nome: 'Serafim', raridade: 'lendario', tema: 'Celestial', cor: '#fff6d5', cor2: '#d9a400', cor3: '#7ee8ff', deco: 'asasLuz', hp: 100,
  desc: 'Seis asas de luz e nenhuma misericórdia.',
  passiva: 'Cura 1 de vida por segundo.',
  tick: (W, b, H, dt) => auto(b, dt, 'reg', 1, () => { if (b.hp < b.hpMax) b.hp = Math.min(b.hpMax, b.hp + 1); }),
  hab: [
    { id: 'lancas', nome: 'Lanças de Luz', icone: 'lanca', cd: 8, desc: 'Seis lanças surgem em volta e disparam juntas.', fx: (W, b, H) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const p = H.proj(W, b, { vis: 'luz', a, vel: 0, r: 9, dano: 3.8, atraso: .55, segue: true, cor: '#fff3b0', vida: 2.5 }); H.depois(W, .55, () => { const o = H.alvo(W, b); if (!o) return; const aa = Math.atan2(o.y - p.y, o.x - p.x); p.vx = Math.cos(aa) * 1000; p.vy = Math.sin(aa) * 1000; }); } } },
    { id: 'bencao', nome: 'Bênção', icone: 'cura', cd: 14, ia: 'ferido', som: 'cura', desc: 'Cura 25 de vida e ganha um escudo de luz.', fx: (W, b, H) => { H.cura(W, b, 25); b.st.escudo = 3; b.st.escudoV = 15; } },
    { id: 'julgamento', nome: 'Julgamento', icone: 'pilar', ult: true, desc: 'Três pilares de luz caem no inimigo.', fx: (W, b, H) => { for (let i = 0; i < 3; i++) H.depois(W, i * .4, () => { const o = H.alvo(W, b, true); if (!o) return; const x = o.x + o.vx * .35, y = o.y + o.vy * .35; H.efx(W, b, { vis: 'pilar', x, y, r: 95, atraso: .5, dur: .9, dano: 21, tick: 9, cor: '#fff3b0', aoFim: () => {} }); H.depois(W, .5, () => { H.ev(W, 'flash', '#fffbe0', .2); H.ev(W, 'tremer', 12); H.ev(W, 'som', 'explo'); }); }); } }
  ] });

def({ id: 'buraco', nome: 'Buraco Negro', raridade: 'lendario', tema: 'Cósmica', cor: '#1a1033', cor2: '#000000', cor3: '#b388ff', deco: 'disco', hp: 118,
  contato: (W, b, o, H) => H.dano(W, o, 5, b),
  desc: 'Tudo que chega perto demais não volta.',
  passiva: 'Às vezes engole projéteis inimigos e se cura com eles. Encostar nele machuca.',
  absorve: (W, b, p, H) => { if (b.st.horizonte > 0 || Math.random() < .25) { H.cura(W, b, 2); H.ev(W, 'anel', b.x, b.y, b.r * 1.3, '#b388ff'); return true; } return false; },
  hab: [
    { id: 'gravidade', nome: 'Poço de Gravidade', icone: 'buraco', cd: 9, desc: 'Abre um poço que puxa e esmaga.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const [x, y] = pontoNaArena((o.x + b.x) / 2, (o.y + b.y) / 2); H.efx(W, b, { vis: 'buraco', x, y, r: 60, dur: 2.6, dano: 5, tick: .3, cor: '#b388ff', atualiza: (W, e, H) => H.puxar(W, b, e.x, e.y, 320, 12) }); } },
    { id: 'horizonte', nome: 'Horizonte de Eventos', icone: 'escudo', cd: 12, ia: 'defesa', desc: 'Por 3 segundos, engole todos os projéteis.', fx: (W, b) => { b.st.horizonte = 3; b.st.aura = 3; } },
    { id: 'colapso', nome: 'Colapso', icone: 'buraco', ult: true, desc: 'Puxa tudo para o centro e explode.', fx: (W, b, H) => { H.efx(W, b, { vis: 'buraco', x: 500, y: 500, r: 90, dur: 2.6, dano: 2, tick: .3, cor: '#b388ff', grande: 1, atualiza: (W, e, H) => H.puxar(W, b, 500, 500, 900, 16), aoFim: (W, e, H) => { H.area(W, b, 500, 500, 280, 26, '#d6c2ff', { empurra: 900 }); H.ev(W, 'flash', '#ffffff', .4); H.ev(W, 'tremer', 26); H.ev(W, 'som', 'explo'); } }); } }
  ] });

def({ id: 'estelar', nome: 'Feiticeiro Estelar', raridade: 'lendario', tema: 'Anime', cor: '#6c3ce0', cor2: '#1d0b4f', cor3: '#ffd166', deco: 'estrelas', hp: 100,
  desc: 'Desenha constelações no ar e elas cortam como navalha.',
  passiva: 'Véu estelar: projéteis causam 40% a menos de dano nele.',
  reducao: (W, b, opt) => opt.proj ? .6 : 1,
  tick: (W, b, H, dt) => auto(b, dt, 'est', 2.2, () => H.proj(W, b, { vis: 'estrela', vel: 520, r: 9, dano: 4, guiado: 2, cor: '#ffd166', gira: 8 })),
  hab: [
    { id: 'constelacao', nome: 'Constelação', icone: 'estrela', cd: 8, desc: 'Cinco estrelas em volta do inimigo se ligam em linhas cortantes.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const pts = []; const a0 = rnd(0, 6.28); for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * 6.283; pts.push(pontoNaArena(o.x + Math.cos(a) * 150, o.y + Math.sin(a) * 150, 20)); } for (let i = 0; i < 5; i++) { const p = pts[i], q = pts[(i + 2) % 5]; H.efx(W, b, { vis: 'constel', x: p[0], y: p[1], a: Math.atan2(q[1] - p[1], q[0] - p[0]), len: Math.hypot(q[0] - p[0], q[1] - p[1]), larg: 14, atraso: .7, dur: 1.1, dano: 6, tick: .5, cor: '#ffd166' }); } } },
    { id: 'passo', nome: 'Passo Cósmico', icone: 'portal', cd: 7, ia: 'defesa', desc: 'Some e aparece do outro lado da arena.', fx: (W, b, H) => { H.tp(W, b, L - b.x + rnd(-80, 80), L - b.y + rnd(-80, 80)); b.st.invul = .35; } },
    { id: 'ceu', nome: 'Céu Noturno', icone: 'lua', ult: true, desc: 'A arena vira noite e estrelas cadentes caçam os inimigos.', fx: (W, b, H) => { H.efx(W, b, { vis: 'noite', x: 500, y: 500, r: 0, dur: 4.2, cor: '#1d0b4f' }); for (let i = 0; i < 16; i++) H.depois(W, .2 + i * .24, () => { const o = H.alvo(W, b, true); if (!o) return; const [x, y] = pontoNaArena(o.x + rnd(-50, 50) + o.vx * .3, o.y + rnd(-50, 50) + o.vy * .3); H.proj(W, b, { vis: 'cadente', x, y, vx: 0, vy: 0, r: 30, cai: .45, dano: 0, grande: true, aoFim: (W, p, H) => H.area(W, b, p.x, p.y, 58, 6.5, '#ffd166') }); }); } }
  ] });

def({ id: 'fenix', nome: 'Fênix', raridade: 'lendario', tema: 'Fantasia', cor: '#ff4800', cor2: '#7d1100', cor3: '#ffd000', deco: 'chamas', hp: 90, renascer: true, dashDano: 12,
  desc: 'Pode cair. Vai voltar.',
  passiva: 'Renasce uma vez com 40% da vida.',
  hab: [
    { id: 'penas', nome: 'Penas de Fogo', icone: 'pena', cd: 5, desc: 'Cinco penas que queimam.', fx: (W, b, H) => leque(W, b, H, 5, .8, { vis: 'pena', vel: 740, r: 8, dano: 3.5, status: 'queima', statusDur: 1.5, statusV: 2, cor: '#ffb000' }) },
    { id: 'rasante', nome: 'Rasante', icone: 'asas', cd: 9, ia: 'perto', iaD: 320, desc: 'Um mergulho em chamas.', fx: (W, b, H) => { b.extra.rastroFogo = .4; H.dash(W, b, ang(W, b, H), 1050, .4); } },
    { id: 'renasc', nome: 'Explosão Solar', icone: 'fogo', ult: true, desc: 'Explode em chamas e se cura.', fx: (W, b, H) => { H.cura(W, b, 30); H.area(W, b, b.x, b.y, 230, 16, '#ffb000', { status: 'queima', dur: 3, val: 2.5, empurra: 600 }); H.ev(W, 'flash', '#ffcf70', .35); H.ev(W, 'tremer', 18); } }
  ],
  tick: (W, b, H, dt) => { if (b.extra.rastroFogo > 0) { b.extra.rastroFogo -= dt; auto(b, dt, 'rf', .06, () => H.efx(W, b, { vis: 'chama', x: b.x, y: b.y, r: 36, dur: 1.4, dano: 2, tick: .3, status: 'queima', statusDur: 1.2, statusV: 2, cor: '#ff4800' })); } } });

def({ id: 'kraken', nome: 'Kraken', raridade: 'lendario', tema: 'Fantasia', cor: '#2ec4b6', cor2: '#03506f', deco: 'manchas', hp: 115, massa: 1.3,
  desc: 'Três tentáculos, zero vontade de soltar.',
  passiva: 'Três tentáculos giram em volta dele.',
  armas: [{ tipo: 'tentaculo', dano: 4.5 }, { tipo: 'tentaculo', off: 2.094, dano: 4.5 }, { tipo: 'tentaculo', off: 4.189, dano: 4.5 }],
  hab: [
    { id: 'tinta', nome: 'Jato de Tinta', icone: 'gota', cd: 10, desc: 'Tinta que silencia e deixa lento.', fx: (W, b, H) => H.proj(W, b, { vis: 'tinta', vel: 560, r: 16, dano: 5, status: 'silencio', statusDur: 2, grande: true, cor: '#1b1b2f', aoFim: (W, p, H) => H.efx(W, b, { vis: 'zona', x: p.x, y: p.y, r: 80, dur: 3, status: 'lento', statusDur: .4, tick: .3, cor: '#3a2d5c' }) }) },
    { id: 'redemoinho', nome: 'Redemoinho', icone: 'tornado', cd: 12, desc: 'Um redemoinho em volta dele puxa os inimigos.', fx: (W, b, H) => H.efx(W, b, { vis: 'redemoinho', r: 210, dur: 3, dano: 2, tick: .35, segue: true, cor: '#2ec4b6', atualiza: (W, e, H) => H.puxar(W, b, e.x, e.y, 330, 9) }) },
    { id: 'abraco', nome: 'Abraço do Abismo', icone: 'tentaculo', ult: true, desc: 'Prende o inimigo nos tentáculos por 2 segundos.', fx: (W, b, H) => { const o = H.alvo(W, b, true); if (!o) return; H.status(W, o, 'cong', 2); o.st.preso = 2; H.efx(W, b, { vis: 'tentaculos', x: o.x, y: o.y, r: o.r + 10, dur: 2, dano: 3.5, tick: .2, cor: '#2ec4b6', atualiza: (W, e) => { e.x = o.x; e.y = o.y; } }); } }
  ] });

/* ======================= MÍTICAS ======================= */
def({ id: 'relojoeiro', nome: 'Relojoeiro', raridade: 'mitico', tema: 'Tempo', cor: '#d4af37', cor2: '#4a3500', cor3: '#fff3c4', deco: 'relogio', hp: 132,
  desc: 'Ele não é rápido. Os outros é que ficam devagar.',
  passiva: 'Os ponteiros do relógio são as armas dele.',
  armas: [{ tipo: 'ponteiro', len: 70, dano: 9 }, { tipo: 'ponteiro', len: 44, larg: 8, w: 6, dano: 5.5 }],
  tick: (W, b, H, dt) => { b.extra.hist = b.extra.hist || []; auto(b, dt, 'h', .25, () => { b.extra.hist.push(b.hp); if (b.extra.hist.length > 12) b.extra.hist.shift(); }); },
  hab: [
    { id: 'rebobinar', nome: 'Rebobinar', icone: 'tempo', cd: 13, ia: 'ferido', som: 'tempo', desc: 'Volta a vida para como estava 3 segundos atrás.', fx: (W, b, H) => { const h = b.extra.hist || []; const alvo = h[0] || b.hp; if (alvo > b.hp) H.cura(W, b, alvo - b.hp); H.ev(W, 'rebobinar', b.x, b.y, b.r); } },
    { id: 'acelerar', nome: 'Acelerar', icone: 'tempo', cd: 8, desc: 'Ele e os ponteiros ficam muito mais rápidos.', fx: (W, b) => { b.st.rapido = 4; b.st.giro = 4; b.st.giroV = 2.4; b.st.aura = 4; } },
    { id: 'parar', nome: 'Parar o Tempo', icone: 'tempo', ult: true, som: 'tempo', desc: 'O tempo para por 2,5 segundos. Só ele se mexe.', fx: (W, b, H) => { W.parado = { dono: b.i, t: 2.5 }; H.ev(W, 'som', 'tempo'); b.st.rapido = 2.5; } }
  ] });

def({ id: 'glitch', nome: 'Glitch', raridade: 'mitico', tema: 'Jogos', cor: '#00ffd5', cor2: '#ff00aa', deco: 'glitch', hp: 115, vel: 360,
  desc: 'Um erro no código que aprendeu a lutar.',
  passiva: 'De vez em quando teleporta sozinho para um lugar aleatório.',
  tick: (W, b, H, dt) => auto(b, dt, 'g', 5, () => { if (Math.random() < .6) H.tp(W, b, b.x + rnd(-200, 200), b.y + rnd(-200, 200)); }),
  armas: [{ tipo: 'espada', len: 56, dano: 7, efeito: (W, a, c, H) => { if (Math.random() < .2) H.status(W, c, 'silencio', .8); } }],
  hab: [
    { id: 'troca', nome: 'Troca de Lugar', icone: 'portal', cd: 6, desc: 'Troca de lugar com o inimigo e dá um choque nele.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const x = b.x, y = b.y; H.tp(W, b, o.x, o.y); o.x = x; o.y = y; H.ev(W, 'tp', x, y, '#ff00aa'); H.dano(W, o, 9, b); H.status(W, o, 'atord', .6); } },
    { id: 'corromper', nome: 'Corromper', icone: 'pixel', cd: 12, desc: 'Corrompe o inimigo: silêncio e lentidão.', fx: (W, b, H) => { const o = H.alvo(W, b, true); if (!o) return; H.status(W, o, 'silencio', 2.5); H.status(W, o, 'lento', 2.5); o.st.glitch = 2.5; H.ev(W, 'raio', b.x, b.y, o.x, o.y, '#00ffd5'); H.dano(W, o, 5, b); } },
    { id: 'erro', nome: 'Erro Fatal', icone: 'pixel', ult: true, desc: 'A arena trava: pixels voam para todo lado.', fx: (W, b, H) => { H.ev(W, 'flash', '#ff00aa', .25); for (let k = 0; k < 3; k++) H.depois(W, k * .35, () => { if (!b.vivo) return; H.tp(W, b, rnd(120, 880), rnd(120, 880)); for (let i = 0; i < 9; i++) H.proj(W, b, { vis: 'pixel', a: i / 9 * 6.283 + k, vel: 640, r: 9, dano: 4, quica: 2, cor: i % 2 ? '#00ffd5' : '#ff00aa' }); }); } }
  ] });

def({ id: 'espelho', nome: 'Rei dos Espelhos', raridade: 'mitico', tema: 'Fantasia', cor: '#e8f7ff', cor2: '#7d97b3', cor3: '#ffd6f6', deco: 'coroa', hp: 110,
  desc: 'Tudo o que você joga nele volta para você.',
  passiva: 'Quando acerta com o cetro, cria um brilho que cega e desacelera.',
  armas: [{ tipo: 'cetro', efeito: (W, a, c, H) => H.status(W, c, 'lento', .6) }],
  hab: [
    { id: 'reflexo', nome: 'Reflexo', icone: 'espelho', cd: 11, ia: 'defesa', desc: 'Por 2 segundos, devolve todo dano que receber.', fx: (W, b) => { b.st.reflete = 2.2; } },
    { id: 'prisma', nome: 'Raios de Prisma', icone: 'prisma', cd: 7, desc: 'Três raios de luz partida.', fx: (W, b, H) => { const a = ang(W, b, H); [-.3, 0, .3].forEach((d, i) => H.efx(W, b, { vis: 'feixe', a: a + d, len: 900, larg: 14, dano: 7, tick: 9, dur: .45, segue: true, cor: ['#ff9ad5', '#e8f7ff', '#9ad5ff'][i] })); } },
    { id: 'sala', nome: 'Sala dos Espelhos', icone: 'espelho', ult: true, desc: 'Três cópias de espelho atacam junto com ele.', fx: (W, b, H) => { for (let i = 0; i < 3; i++) H.proj(W, b, { vis: 'clone', a: i / 3 * 6.283, vel: 460, r: 32, dano: 6, guiado: 3, multi: true, hitCd: .5, vida: 5, quica: 30, grande: true, cor: '#e8f7ff', clone: b.def, vidro: true }); } }
  ] });

/* ======================= TERROR URBANO (cristais rubros) ======================= */
def({ id: 'cauda', nome: 'Cauda Escarlate', raridade: 'raro', tema: 'Terror urbano', cor: '#3b1020', cor2: '#0d0306', cor3: '#ff2a3d', deco: 'mascaraLisa', hp: 105,
  desc: 'Uma cauda de cristal vermelho que sai das costas e não erra o bote.',
  passiva: 'O ferrão da cauda envenena.',
  armas: [{ tipo: 'cristal', len: 100, w: 2, dano: 3.4, larg: 14, efeito: (W, a, c, H) => H.status(W, c, 'veneno', 2, 1.1) }],
  hab: [
    { id: 'bote', nome: 'Bote do Ferrão', icone: 'tentaculo', cd: 7, ia: 'perto', iaD: 300, desc: 'A cauda estica e ele dá o bote.', fx: (W, b, H) => { const ar = b.armas[0]; ar.a = ang(W, b, H); ar.ganho += 60; H.depois(W, 1.2, () => { ar.ganho = Math.max(0, ar.ganho - 60); }); H.dash(W, b, ar.a, 850, .3); } },
    { id: 'lascas', nome: 'Lascas Rubras', icone: 'estrela', cd: 6, desc: 'Atira quatro lascas de cristal que envenenam.', fx: (W, b, H) => leque(W, b, H, 4, .5, { vis: 'cristalP', vel: 760, r: 8, dano: 3.5, status: 'veneno', statusDur: 2, statusV: 1.4, cor: '#ff2a3d' }) }
  ] });

def({ id: 'devorador', nome: 'Devorador Mascarado', raridade: 'epico', tema: 'Terror urbano', cor: '#2a0d12', cor2: '#000000', cor3: '#ff2a3d', deco: 'mascaraOssos', hp: 104, roubo: .15, dashDano: 11,
  desc: 'Esconde o rosto atrás de uma máscara de osso e ataca com três tentáculos de cristal.',
  passiva: 'Recupera 15% do dano que causa.',
  armas: [{ tipo: 'cristal', dano: 2.6 }, { tipo: 'cristal', off: 2.094, dano: 2.6 }, { tipo: 'cristal', off: 4.189, dano: 2.6 }],
  hab: [
    { id: 'botefaminto', nome: 'Bote Faminto', icone: 'garra', cd: 7, ia: 'perto', iaD: 320, desc: 'Avança com tudo e se cura se acertar.', fx: (W, b, H) => { H.dash(W, b, ang(W, b, H), 1000, .4); b.st.sede = 1.2; } },
    { id: 'espinhos', nome: 'Espinhos Rubros', icone: 'estrela', cd: 6, desc: 'Seis espinhos de cristal em leque.', fx: (W, b, H) => leque(W, b, H, 6, .9, { vis: 'cristalP', vel: 780, r: 8, dano: 4, cor: '#ff2a3d' }) },
    { id: 'fome', nome: 'Fome Desperta', icone: 'tentaculo', ult: true, desc: 'Seis segundos de fúria: tentáculos maiores, mais dano e cura em cada golpe.', fx: (W, b, H) => { b.st.furia = 6; b.st.furiaV = 1.45; b.st.sede = 6; b.st.aura = 6; b.st.giro = 6; b.st.giroV = 1.8; for (const ar of b.armas) ar.ganho += 45; H.depois(W, 6, () => { for (const ar of b.armas) ar.ganho = Math.max(0, ar.ganho - 45); }); H.ev(W, 'flash', '#5a0010', .3); } }
  ] });

def({ id: 'asarubra', nome: 'Asa de Cristal Rubro', raridade: 'lendario', tema: 'Terror urbano', cor: '#4a0f1a', cor2: '#120306', cor3: '#ff3b55', deco: 'asasCristal', hp: 96, vel: 350,
  desc: 'Das costas saem asas de cristal que disparam lascas como chuva.',
  passiva: 'As asas disparam lascas de cristal sozinhas.',
  tick: (W, b, H, dt) => auto(b, dt, 'lasca', 1.5, () => { leque(W, b, H, 2, .3, { vis: 'cristalP', vel: 820, r: 7, dano: 2.4, cor: '#ff3b55' }); H.ev(W, 'som', 'tiro'); }),
  hab: [
    { id: 'rajada', nome: 'Rajada Cristalina', icone: 'estrela', cd: 7, desc: 'Doze lascas rápidas em sequência.', fx: (W, b, H) => { for (let i = 0; i < 12; i++) H.depois(W, i * .05, () => { if (b.vivo) H.proj(W, b, { vis: 'cristalP', a: ang(W, b, H) + rnd(-.25, .25), vel: 950, r: 7, dano: 2.2, cor: '#ff3b55' }); }); } },
    { id: 'voo', nome: 'Voo Cortante', icone: 'asas', cd: 9, ia: 'perto', iaD: 340, desc: 'Um rasante que deixa cristais cortantes pelo caminho.', fx: (W, b, H) => { b.extra.rastroCristal = .45; H.dash(W, b, ang(W, b, H), 1050, .42); b.st.invul = .25; } },
    { id: 'chuva', nome: 'Chuva Escarlate', icone: 'asas', ult: true, desc: 'Vinte e quatro lascas caem de todos os lados em cima do inimigo.', fx: (W, b, H) => { H.ev(W, 'flash', '#3a0008', .35); const o = H.alvo(W, b, true); if (!o) return; for (let i = 0; i < 24; i++) H.depois(W, .1 + i * .06, () => { const a = rnd(0, 6.28), [px, py] = pontoNaArena(500 + Math.cos(a) * 700, 500 + Math.sin(a) * 700, 12); H.proj(W, b, { vis: 'cristalP', x: px, y: py, a: Math.atan2(o.y - py, o.x - px), vel: 1000, r: 8, dano: 3.2, guiado: 1.2, atravessa: true, vida: 1.8, cor: i % 2 ? '#ff3b55' : '#ffb3be' }); }); } }
  ],
  dashDano: 9 });
BF_RASTRO_CRISTAL();

/* ======================= EXCLUSIVAS PRO ======================= */
def({ id: 'plasma', nome: 'Coroa de Plasma', raridade: 'pro', tema: 'Exclusiva Pro', cor: '#3dd6c6', cor2: '#0b3f6c', cor3: '#c6fff7', deco: 'coroa', hp: 122,
  desc: 'Uma coroa de energia pura que nunca apaga.',
  passiva: 'Ganha um escudo de 12 a cada 6 segundos.',
  tick: (W, b, H, dt) => auto(b, dt, 'esc', 6, () => { b.st.escudo = 8; b.st.escudoV = Math.max(b.st.escudoV || 0, 12); H.ev(W, 'anel', b.x, b.y, b.r * 1.4, '#c6fff7'); }),
  hab: [
    { id: 'orbes', nome: 'Orbes de Plasma', icone: 'orbe', cd: 5, desc: 'Três orbes giram em volta dele por 4 segundos.', fx: (W, b, H) => { for (let i = 0; i < 3; i++) { const p = H.proj(W, b, { vis: 'plasma', r: 13, dano: 6, multi: true, hitCd: .4, vida: 4, orbita: 4, orR: b.r + 52, grande: true, atravessa: true, cor: '#5ff6e6' }); p.oa = i / 3 * 6.283; } } },
    { id: 'descarga', nome: 'Descarga', icone: 'raio', cd: 9, ia: 'perto', iaD: 160, som: 'raio', desc: 'Um choque em volta que atordoa.', fx: (W, b, H) => { H.area(W, b, b.x, b.y, 200, 14, '#5ff6e6', { status: 'atord', dur: .6 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; H.ev(W, 'raio', b.x, b.y, b.x + Math.cos(a) * 200, b.y + Math.sin(a) * 200, '#c6fff7'); } } },
    { id: 'tempestade', nome: 'Tempestade de Plasma', icone: 'coroa', ult: true, som: 'feixe', desc: 'Seis raios de plasma giram como uma coroa gigante.', fx: (W, b, H) => { for (let i = 0; i < 6; i++) H.efx(W, b, { vis: 'feixe', a: i / 6 * 6.283, len: 560, larg: 20, dano: 3, tick: .12, dur: 3, segue: true, giro: 1.8, atraso: .25, cor: i % 2 ? '#5ff6e6' : '#c6fff7' }); } }
  ] });

def({ id: 'prisma', nome: 'Cometa Prisma', raridade: 'pro', tema: 'Exclusiva Pro', cor: '#ff4fd8', cor2: '#4f3cff', cor3: '#fff', deco: 'arcoiris', hp: 100, vel: 360, dashDano: 14,
  desc: 'Deixa um arco-íris por onde passa. E um estrago.',
  passiva: 'Deixa um rastro de arco-íris que machuca.',
  tick: (W, b, H, dt) => auto(b, dt, 'arc', .18, () => H.efx(W, b, { vis: 'arco', x: b.x, y: b.y, r: 22, dur: 1.2, dano: 1.2, tick: .4, cor: RAIN[Math.floor(W.t * 8) % 7] })),
  hab: [
    { id: 'arcoiris', nome: 'Arco-Íris', icone: 'prisma', cd: 7, desc: 'Sete raios coloridos que quicam nas paredes.', fx: (W, b, H) => { const a = ang(W, b, H); for (let i = 0; i < 7; i++) H.proj(W, b, { vis: 'prismaP', a: a + (i / 6 - .5) * 1.1, vel: 760, r: 9, dano: 4, quica: 1, cor: RAIN[i] }); } },
    { id: 'cometa', nome: 'Cometa', icone: 'meteoro', cd: 9, ia: 'perto', iaD: 360, desc: 'Vira um cometa e atravessa o inimigo.', fx: (W, b, H) => { H.dash(W, b, ang(W, b, H), 1150, .45); b.st.invul = .3; } },
    { id: 'refracao', nome: 'Refração Total', icone: 'prisma', ult: true, som: 'feixe', desc: 'Um raio branco bate no inimigo e se parte em sete cores.', fx: (W, b, H) => { const o = H.alvo(W, b, true); if (!o) return; const a = Math.atan2(o.y - b.y, o.x - b.x); H.efx(W, b, { vis: 'feixe', a, len: Math.hypot(o.x - b.x, o.y - b.y), larg: 40, dano: 10, tick: 9, dur: .6, cor: '#ffffff' }); H.depois(W, .3, () => { for (let i = 0; i < 7; i++) H.efx(W, b, { vis: 'feixe', x: o.x, y: o.y, a: a + (i / 7) * 6.283, len: 700, larg: 22, dano: 5, tick: 9, dur: .7, cor: RAIN[i] }); H.ev(W, 'flash', '#ffffff', .25); }); } }
  ] });

/* ======================= EXCLUSIVAS PRO MAX ======================= */
def({ id: 'supernova', nome: 'Supernova', raridade: 'promax', tema: 'Exclusiva Pro Max', cor: '#fff1a8', cor2: '#ff3d00', cor3: '#ffffff', deco: 'sol', hp: 130,
  contato: (W, b, o, H) => { H.dano(W, o, 6, b); H.status(W, o, 'queima', 1.5, 2.5); },
  desc: 'Uma estrela no último segundo de vida. Que dura a luta inteira.',
  passiva: 'Queima quem estiver perto dela e quem encosta nela.',
  tick: (W, b, H, dt) => auto(b, dt, 'aura', .5, () => { for (const o of H.inimigos(W, b)) if (Math.hypot(o.x - b.x, o.y - b.y) < b.r * b.escala + o.r + 110) H.dano(W, o, 3, b, { cor: '#ffb000' }); }),
  hab: [
    { id: 'erupcao', nome: 'Erupção Estelar', icone: 'sol', cd: 6, desc: 'Doze bolas de plasma explodem para todos os lados.', fx: (W, b, H) => { for (let i = 0; i < 12; i++) H.proj(W, b, { vis: 'plasma', a: i / 12 * 6.283, vel: 600, r: 11, dano: 5, cor: i % 2 ? '#ffd000' : '#ff5400' }); H.ev(W, 'anel', b.x, b.y, 150, '#fff1a8'); } },
    { id: 'gigante', nome: 'Gigante Vermelha', icone: 'sol', cd: 14, desc: 'Cresce, fica mais forte e mais quente por 5 segundos.', fx: (W, b, H) => { b.escala = 1.6; b.st.furia = 5; b.st.furiaV = 1.35; b.st.aura = 5; H.depois(W, 5, () => { b.escala = 1; }); } },
    { id: 'nova', nome: 'SUPERNOVA', icone: 'explosao', ult: true, desc: 'Brilha mais que a arena e explode tudo.', fx: (W, b, H) => { b.st.cong = .9; b.st.invul = 1.2; H.efx(W, b, { vis: 'carga', r: 130, dur: .9, cor: '#fff1a8' }); H.depois(W, .9, () => { H.area(W, b, b.x, b.y, 640, 30, '#ffd000', { status: 'queima', dur: 3, val: 3, empurra: 1000 }); H.ev(W, 'flash', '#ffffff', .7); H.ev(W, 'nova', b.x, b.y); H.ev(W, 'tremer', 34); H.ev(W, 'som', 'explo'); }); } }
  ] });

def({ id: 'vazio', nome: 'Imperador do Vazio', raridade: 'promax', tema: 'Exclusiva Pro Max', cor: '#2b0a3d', cor2: '#000000', cor3: '#c400ff', deco: 'coroaVazio', hp: 96,
  desc: 'Governa o espaço entre as coisas.',
  passiva: 'Duas foices do vazio giram em volta dele.',
  armas: [{ tipo: 'foice', dano: 4.6 }, { tipo: 'foice', off: Math.PI, dano: 4.6 }],
  hab: [
    { id: 'portal', nome: 'Portal', icone: 'portal', cd: 6, desc: 'Entra num portal e sai do lado do inimigo cortando.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; H.ev(W, 'portal', b.x, b.y, '#c400ff'); const a = rnd(0, 6.28); H.tp(W, b, o.x + Math.cos(a) * (o.r + b.r + 25), o.y + Math.sin(a) * (o.r + b.r + 25)); H.ev(W, 'portal', b.x, b.y, '#c400ff'); H.area(W, b, o.x, o.y, 30, 10, '#c400ff'); } },
    { id: 'rachadura', nome: 'Rachadura', icone: 'raio', cd: 10, desc: 'Abre uma fenda no espaço que corta e prende.', fx: (W, b, H) => { const o = H.alvo(W, b); if (!o) return; const a = ang(W, b, H); H.efx(W, b, { vis: 'fenda', x: b.x, y: b.y, a, len: 1300, larg: 26, dano: 8, tick: .5, atraso: .35, dur: 1.8, status: 'lento', statusDur: 1, cor: '#c400ff' }); } },
    { id: 'fim', nome: 'Fim do Mundo', icone: 'buraco', ult: true, desc: 'O espaço se parte: fendas giram e o inimigo fica sem poderes.', fx: (W, b, H) => { const o = H.alvo(W, b, true); if (o) H.status(W, o, 'silencio', 3); H.ev(W, 'flash', '#2b0a3d', .5); for (let i = 0; i < 4; i++) H.efx(W, b, { vis: 'fenda', x: 500, y: 500, a: i / 4 * Math.PI, len: 1500, larg: 24, dano: 4, tick: .25, atraso: .4, dur: 3.2, giro: .9, cor: '#c400ff', centro: true, atualiza: (W, e) => { e.x = 500 - Math.cos(e.a) * 750; e.y = 500 - Math.sin(e.a) * 750; } }); } }
  ] });

BF.BOLAS = {};
BF.LISTA = B;
const ORDEM = ['comum', 'raro', 'epico', 'lendario', 'mitico', 'pro', 'promax'];
B.forEach((b, i) => { b.ordem = ORDEM.indexOf(b.raridade) * 100 + i; BF.BOLAS[b.id] = b; });
})();
