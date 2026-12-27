// FNIF · as quatro noites: o que o rádio fala, quando cada bicho vem e como se escapa dele.
import * as T from 'three';
import { AR } from 'fnif/atmosfera';
import { Som } from 'fnif/som';
import { altura, distTrilhaRapida, TRILHAS, LUGAR, Y0, MEIA, ESCADA } from 'fnif/mundo';
import { clamp, lerp, suave, vai, rnd, pega, angulo, TAU } from 'fnif/util';
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), _v = V3(), _w = V3();

export const NOITES = [null,
  { dur: 240, bat: 46, gasto: 1, clima: 'noite1', data: '12 de junho de 1987', nome: 'O emprego', torre: [205, -14],
    escora: { ini: 40, entre: [30, 42], sobe: 22, janela: 10 }, rastro: { vel: 2.5, ini: 9, volta: 15, cabine: 34 } },
  { dur: 270, bat: 52, gasto: 1.45, clima: 'noite2', data: '13 de junho de 1987', nome: 'Neblina', torre: [150, -9], senha: 'PINHÃO',
    escora: { ini: 58, entre: [30, 44], sobe: 19, janela: 8.5 }, rastro: { vel: 2.9, ini: 8, volta: 13, cabine: 30 }, olheira: { ini: 34, entre: [44, 60], aberta: 8, ira: 3 },
    visitas: [{ em: .3, falso: false }, { em: .62, falso: true, senha: null }], torreChama: .48 },
  { dur: 300, bat: 50, gasto: 1.6, clima: 'noite3', data: '14 de junho de 1987', nome: 'Tempestade', torre: [96, -7], senha: 'CERRAÇÃO',
    escora: { ini: 46, entre: [26, 38], sobe: 16, janela: 7.5 }, rastro: { vel: 3.2, ini: 8, volta: 12, cabine: 26 }, olheira: { ini: 84, entre: [48, 66], aberta: 8.5, ira: 2.6 }, guara: { ouve: 1, vel: 5 }, mariposas: { junta: 11 }, compadreChao: .75,
    visitas: [{ em: .2, falso: true, senha: 'PINHÃO' }, { em: .46, falso: false }, { em: .78, falso: true, senha: null }], torreChama: .33 },
  { dur: 330, bat: 55, gasto: 1.65, clima: 'noite4', data: '15 de junho de 1987', nome: 'Torre 2', torre: [96, -7], senha: 'GEADA',
    escora: { ini: 38, entre: [25, 36], sobe: 14, janela: 6.8 }, rastro: { vel: 3.4, ini: 7, volta: 11, cabine: 24 }, olheira: { ini: 66, entre: [52, 70], aberta: 8.5, ira: 2.4 }, guara: { ouve: 1.15, vel: 5.4 }, mariposas: { junta: 10 }, compadreChao: .8,
    visitas: [{ em: .24, falso: true, senha: 'GEADA' }, { em: .67, falso: true, senha: 'GEADA' }], chefe: true }
];
export const PESADELO = { ...NOITES[4], dur: 360, bat: 45, gasto: 1.8, nome: 'Pesadelo', escora: { ini: 18, entre: [16, 24], sobe: 11, janela: 5.8 }, rastro: { vel: 4, ini: 5, volta: 8, cabine: 17 }, olheira: { ini: 34, entre: [34, 46], aberta: 9, ira: 1.7 }, pesadelo: true };

export const FALAS = {
  1: { ini: [['Base', 'Torre 1, aqui é a Base. Boa noite, novato. Eu sou a Cida.'], ['Base', 'O serviço é um só: ficar acordado até as seis.'], ['Base', 'Tudo aí em cima vive de bateria. A luminária, a lanterna forte e a trava do alçapão.'], ['Base', 'Quando ela acabar, desça e ligue o próximo gerador. É no fim da trilha, siga as estacas brancas.'], ['Base', 'Se ouvir raspar no ferro, tem coisa subindo. Ache a janela e jogue a lanterna na cara dela.'], ['Base', 'E não fique muito tempo no escuro. É sério.']],
    meio: [.42, [['Base', 'Novato, uma coisa. O Nivaldo, que ficava aí antes, dizia que era seguido na mata.'], ['Base', 'Que a coisa só andava quando ele não olhava. Então olhe.'], ['Base', 'Ah, e a Torre 2 está desativada. Se ela chamar, não atenda.']]] },
  2: { ini: [['Base', 'Boa noite, Torre 1. A serra fechou de neblina.'], ['Base', 'Se ouvir um canto triste, descendo, apague tudo. É a Olheira. Ela vai aonde tem luz.'], ['Base', 'O Tião passa aí mais tarde com uma bateria. A senha dele hoje é PINHÃO.'], ['Base', 'Bateram no alçapão? Peça a senha. Se errar, não abra. Tem coisa nessa mata que aprende a cara da gente.']] },
  3: { ini: [['Base', 'Torre 1, a tempestade pegou a serra. Segura firme aí.'], ['Base', 'Tem um guará cego rondando os geradores. Ele não vê nada, mas ouve tudo.'], ['Base', 'Lá embaixo, ande agachado. Se ele chegar perto, pare e prenda a respiração.'], ['Base', 'As mariposas vêm na luz e comem a bateria. Apague tudo um pouco que elas vão embora.'], ['Base', 'A senha do Tião hoje é CERRAÇÃO.']],
    meio: [.6, [['Base', 'Novato... eu fui conferir no arquivo.'], ['Base', 'A Torre 2 foi demolida em 79.'], ['Base', 'Então que luz é essa no morro?']]] },
  4: { ini: [['Base', 'O Tião não voltou ontem.'], ['Base', 'Hoje não abra para ninguém. Nem com a senha certa. Ouviu?'], ['Base', 'Se ouvir uma buzina, apague tudo e se abaixe. Fique abaixo da janela até passar.'], ['Base', 'Amanhã cedo eu te tiro daí. Eu prometo.']],
    meio: [.3, [['Base', 'Novato? A luz do morro apagou.'], ['Base', 'Ela está andando. A torre está andando.']]] }
};
const TORRE2 = { 2: [['Torre 2', 'Torre 1... aqui é a Torre 2.'], ['Torre 2', 'Está frio aqui. Acende a lanterna.'], ['Torre 2', 'Quero ver onde você está.']], 3: [['Torre 2', 'Torre 1. Você me vê?'], ['Torre 2', 'Eu te vejo.'], ['Torre 2', 'Falta pouco.']] };
export const FOLHAS = [
  ['Dia 3', 'Contei as luzes do morro de novo. Duas torres: a minha e a outra. Nunca vi ninguém subir na outra.'],
  ['Dia 9', 'O bicho que me segue tem o pé virado. Fui atrás da pegada dele a noite toda e dei na minha própria escada.'],
  ['Dia 14', 'Perguntei para a Cida quem trabalha na Torre 2. Ela riu. Depois parou de rir.'],
  ['Dia 20', 'A Olheira não é má. Só não gosta de luz. Eu também não gosto mais.'],
  ['Dia 26', 'Hoje o Tião bateu no alçapão. O Tião estava sentado do meu lado.'],
  ['Dia 31', 'Medi com o goniômetro. A Torre 2 está quarenta metros mais perto do que em maio.'],
  ['Dia 32', 'Ela para quando amanhece. Fica onde estiver. Por isso ninguém nota.'],
  ['sem data', 'Se eu sumir, não me procure na mata. Olhe para cima e conte as janelas acesas.']
];
export const ONDE_FOLHAS = { 1: [[0, -26.8, 9.9, .06, 'acampamento'], [1, 9.2, 29.4, .06, 'picape']], 2: [[2, -13.2, -26.6, .06, 'pedras'], [3, 4.4, 10.6, .06, 'placa']], 3: [[4, -30.4, 6.2, .06, 'acampamento'], [5, 13.8, 33.6, .06, 'picape']], 4: [[6, -17.6, -27.6, .06, 'pedras'], [7, 19.2, -10.6, .06, 'gerador']] };
export const BICHOS_LIVRO = {
  escora: ['A Escora', 'Sobe pelo ferro. Ouça de que lado raspa e jogue a luz na janela.'], rastro: ['O Rastro', 'Só anda quando você não olha. Encare com a lanterna. No escuro da cabine ele entra.'], olheira: ['A Olheira', 'Canta triste antes de pousar. Apague tudo até ela fechar os olhos.'], compadre: ['O Compadre', 'Parece gente. Peça a senha antes de abrir. Na mata, não chegue perto.'], guara: ['O Guará-Cego', 'Caça pelo som. Agache. Se ele chegar perto, fique parado.'], mariposas: ['As mariposas', 'Vêm na luz e comem a bateria. Fique uns segundos no escuro.'], torre2: ['A Torre 2', 'Ouviu a buzina: luz apagada e cabeça abaixo da janela.']
};
export const DICAS = { escora: 'A Escora subiu. Quando raspar no ferro, vire para o lado do som e mantenha a luz nela até cair.', rastro: 'O Rastro só anda quando você não olha. Olhe para trás e segure a lanterna nele.', rastroCabine: 'Cabine escura demais. Acenda a luminária, ou aponte a luz para o Rastro.', olheira: 'A Olheira viu a sua luz. Quando ela cantar, apague a luminária e a lanterna.', compadre: 'Aquilo não era o Tião. Peça a senha e confira no livro antes de abrir.', compadreChao: 'Gente de verdade não fica acenando no mato de madrugada. Passe longe.', compadreForca: 'Sem bateria, a trava do alçapão solta. Fique em cima da tampa até ele desistir.', guara: 'O Guará-Cego ouviu você. Ande agachado e pare quando ele chegar perto.', torre2: 'A Torre 2 viu você. Na buzina, apague as luzes e fique abaixado até o facho passar.' };

export class Noite {
  constructor(J, n, pesadelo) {
    this.J = J; this.n = n; this.c = pesadelo ? PESADELO : NOITES[n]; this.t = 0; this.fim = false; const c = this.c;
    this.eventos = []; this.escuro = 0; this.vistos = {};
    this.es = { e: 'fora', t: c.escora.ini, lado: 0, h: 0, luz: 0, som: 0 }; this.ra = { e: 'fora', t: c.rastro.ini, luz: 0, som: 0 };
    if (c.olheira) this.ol = { e: 'fora', t: c.olheira.ini, ira: 0, abre: 0 }; if (c.guara) this.gu = { e: 'ronda', a: rnd(0, TAU), som: 5, alvo: V3(), p: V3(), ouviu: 0 };
    if (c.mariposas) this.ma = { q: 0, junta: 0 }; this.vi = { e: 'fora', i: 0, t: 0 }; this.cc = { e: 'fora' }; this.t2 = { e: 'longe', busca: 0, prox: 0 }; this.raio = 9; this.clarao = 0;
    const f = FALAS[n]; if (f && !pesadelo) { this.chama(3.2, 'BASE', f.ini, true); if (f.meio) this.chama(f.meio[0] * c.dur, 'BASE', f.meio[1]); } if (c.torreChama) this.chama(c.torreChama * c.dur, 'TORRE 2', TORRE2[n]);
    this.poeTorre();
  }
  poeTorre() { const J = this.J, [d, y] = this.c.torre, a = -2.06; this.t2.a = a; this.t2.x = Math.cos(a) * d; this.t2.z = Math.sin(a) * d; J.b.torre.planta(this.t2.x, this.t2.z, y, Math.atan2(-this.t2.x, -this.t2.z)); }
  chama(t, quem, falas, primeira) { this.eventos.push({ t, quem, falas, primeira }); this.eventos.sort((a, b) => a.t - b.t); }
  get hora() { return Math.min(6, this.t / this.c.dur * 6); }
  // com a Olheira, a Torre 2 ou o Guará em cima, os outros esperam a vez
  calmo(d) { const g = this.gu; return !this.ocupada() && !(g && g.on && Math.hypot(this.J.b.guara.pos.x - this.J.jog.x, this.J.b.guara.pos.z - this.J.jog.z) < d); }
  viu(b) { if (!this.vistos[b]) { this.vistos[b] = 1; this.J.conheceu(b); } }
  ocupada() { const o = this.ol; return !!(o && o.e !== 'fora') || this.t2.busca > 0; } // hora de ficar no escuro
  passo(dt) {
    const J = this.J, c = this.c; this.t += dt; const jog = J.jog, cab = jog.lugar === 'cabine', chao = jog.lugar === 'chao';
    // energia
    if (J.en.bat > 0) { let g = .28 * c.gasto; if (J.en.lamp) g += .12 * c.gasto; if (J.luz && cab) g += 1.15; if (this.ma) g *= 1 + this.ma.q * 1.6; J.en.bat = Math.max(0, J.en.bat - g * dt); if (J.en.bat <= 0) J.apagou(); }
    // rádio
    const ev = this.eventos[0]; if (ev && this.t >= ev.t && !J.radio.ativo && !J.falando && !this.ocupada()) { this.eventos.shift(); J.tocaRadio(ev); }
    // escuro na cabine
    if (cab && !J.en.lamp && !this.ocupada()) this.escuro += dt * (J.luz ? .35 : 1); else if (J.en.lamp) this.escuro = Math.max(0, this.escuro - dt * 4);
    this.escora(dt, cab, chao); this.rastro(dt, cab, chao); if (this.ol) this.olheira(dt, cab, chao); if (c.visitas) this.visita(dt, cab); if (this.gu) this.guara(dt, chao); if (this.ma) this.mariposas(dt, cab); if (c.compadreChao) this.compadreChao(dt, chao); if (c.chefe) this.torre2(dt, cab, chao); if (c.clima === 'noite3') this.tempestade(dt);
    if (this.t >= c.dur && !this.fim && !J.morto && cab) { this.fim = true; J.amanhece(); } else if (this.t >= c.dur && !this.fim && !J.morto && !this.avisoFim) { this.avisoFim = true; J.aviso('São seis horas. Volte para a torre.'); }
  }
  // ---------- Escora ----------
  escora(dt, cab, chao) {
    const s = this.es, c = this.c.escora, J = this.J, b = J.b.escora, lado = i => V3([0, 1, 0, -1][i] * 3, 0, [1, 0, -1, 0][i] * 3);
    if (s.e === 'fora') { if (!cab || this.ocupada() || this.vi.e !== 'fora') return; s.t -= dt; if (s.t <= 0 && this.t < this.c.dur - 8) { s.e = 'sobe'; s.lado = pega([0, 1, 2, 3].filter(i => i !== s.lado)); s.h = 0; s.som = .2; s.luz = 0; } }
    else if (s.e === 'sobe') { const para = !cab || this.ocupada() || this.vi.e !== 'fora'; if (!para || s.h < .55) s.h = Math.min(para ? .55 : 1, s.h + dt / c.sobe); s.som -= dt * (para ? .4 : 1); const p = lado(s.lado); p.y = 1 + s.h * (Y0 - 1.5); if (s.som <= 0) { Som.toca('escora' + (1 + (Math.random() * 3 | 0)), { em: p, v: .35 + s.h * .75, perto: 4 }); if (cab && s.h > .4) J.treme(.05 + s.h * .12); s.som = lerp(3.4, 1.35, s.h); } b.posa(dt, { lado: s.lado, h: s.h, cam: J.cam }); if (s.h >= 1) { s.e = 'janela'; s.t = c.janela; s.k = 0; Som.toca('sustinho', { v: .4 }); } }
    else if (s.e === 'janela') { s.k = Math.min(1, s.k + dt / .9); const alvo = lado(s.lado).setY(Y0 + 1.6); if (!(this.t2.busca > 0) && !(this.ol && this.ol.e === 'aberta')) s.t -= dt; const m = s.k > .5 ? J.mira(alvo, .34) : 0; s.luz = clamp(s.luz + (m ? dt * m / 1.15 : -dt * .5), 0, 1); s.som -= dt; if (s.som <= 0) { Som.toca('escora' + (1 + (Math.random() * 3 | 0)), { em: alvo, v: .9, tom: 1.25 }); s.som = 1.6; } b.posa(dt, { lado: s.lado, h: 1, janela: s.k, luz: s.luz, cam: J.cam }); if (J.vendo(alvo, .5)) this.viu('escora'); if (s.luz >= 1) { s.e = 'cai'; s.q = 0; Som.toca('escora_cai', { em: alvo, v: .9, perto: 5 }); } else if (s.t <= 0) { if (cab) J.morre('escora'); else s.t = 2.5; } }
    else if (s.e === 'cai') { s.q += dt; b.cai(dt, s.q); if (s.q > 2.4) { b.some(); s.e = 'fora'; s.t = rnd(...c.entre); } }
  }
  // ---------- Rastro ----------
  rastro(dt, cab, chao) {
    const s = this.ra, c = this.c.rastro, J = this.J, b = J.b.rastro, jog = J.jog, foge = () => { s.e = 'fora'; s.t = c.volta * rnd(.8, 1.3); b.some(); Som.toca('rastro_perto', { em: b.pos.clone().setY(b.pos.y + 1), v: .9 }); J.folhas(b.pos); };
    if (s.e === 'fora') { if (chao) { if (this.calmo(9)) s.t -= dt; if (s.t <= 0) { const a = Math.atan2(J.frente.x, J.frente.z) + Math.PI + rnd(-.6, .6), d = rnd(13, 17); b.pos.set(jog.x + Math.sin(a) * d, 0, jog.z + Math.cos(a) * d); const r = Math.hypot(b.pos.x, b.pos.z); if (r > 43) b.pos.multiplyScalar(43 / r); b.pos.y = altura(b.pos.x, b.pos.z); b.passos.solto = true; s.e = 'segue'; s.luz = 0; s.som = 0; s.vida = 0; Som.toca('galho', { em: b.pos, v: .8 }); } } else if (cab && this.escuro > c.cabine) { let m = null, q = -2; for (const [x, z] of [[-1.35, -.9], [1.75, -1.7], [1.75, .4], [-.9, 1.8]]) { _v.set(x - jog.x, 0, z - jog.z).normalize(); const f = -(_v.x * J.frente.x + _v.z * J.frente.z), d = Math.hypot(x - jog.x, z - jog.z); if (d > 1.7 && f > q) { q = f; m = [x, z]; } } if (!m) return; b.pos.set(m[0], Y0, m[1]); b.passos.solto = true; s.e = 'cabine'; s.luz = 0; s.vida = 0; s.pausa = 2.2; Som.toca('rastro_sussurro', { em: b.pos.clone().setY(Y0 + 1.8), v: 1 }); } else if (!chao) s.t = Math.max(s.t, 5); return; }
    const cb = s.e === 'cabine', cabeca = _w.copy(b.pos).setY(b.pos.y + 1.55).clone(), d = Math.hypot(b.pos.x - jog.x, b.pos.z - jog.z), visto = J.vendo(cabeca, cb ? .75 : .62) && (cb || d < 26); s.vida += dt; s.som -= dt;
    if (cb) { if (!cab) return void (b.some(), s.e = 'fora', s.t = c.ini, this.escuro = 0); if (J.en.lamp) { this.escuro = 0; foge(); return; } }
    else if (!chao) { b.some(); s.e = 'fora'; s.t = c.ini; return; }
    const m = J.mira(cabeca, cb ? .4 : .24); s.luz = clamp(s.luz + (m && d < 20 ? dt / (cb ? 1.6 : 1.5) : -dt * .35), 0, 1); if (visto && d < 14) { this.viu('rastro'); if (!s.susto) { s.susto = 1; Som.toca('sustinho', { v: .55 }); } }
    b.vel.set(0, 0, 0); if (!visto) { s.susto = 0; const v = cb ? (s.pausa > 0 ? (s.pausa -= dt, 0) : .42) : this.calmo(7) || d > 9 ? c.vel * (jog.correndo ? 1.25 : 1) : 0; _v.set(jog.x - b.pos.x, 0, jog.z - b.pos.z).normalize(); if (!cb) for (const o of J.mundo.solidos) { const x = b.pos.x - o.x, z = b.pos.z - o.z, q = Math.hypot(x, z); if (q < o.r + .8 && q > .01) { _v.x += x / q * 1.1; _v.z += z / q * 1.1; } } _v.normalize(); b.vel.copy(_v).multiplyScalar(v); b.pos.addScaledVector(b.vel, dt); b.pose += dt * 1.7; if (s.som <= 0) { Som.toca(cb ? 'rastro_sussurro' : 'rastro_perto', { em: cabeca, v: cb ? .8 : .75, perto: 3.4 }); s.som = cb ? 3 : clamp(d * .22, 1.1, 3); } }
    if (!cb) b.pos.y = altura(b.pos.x, b.pos.z); b.posa(dt, { cam: J.cam, parado: visto, chao: cb ? Y0 : null, alto: cb ? .32 : 0 }); J.medo = Math.max(J.medo, suave(11, 2, d));
    if (s.luz >= 1) { if (cb) this.escuro = -8; foge(); } else if (d < (cb ? .75 : 1.25)) J.morre('rastro', cb ? 'rastroCabine' : null);
  }
  // ---------- Olheira ----------
  olheira(dt, cab, chao) {
    const s = this.ol, c = this.c.olheira, J = this.J, b = J.b.olheira;
    if (s.e === 'fora') { if (this.es.e !== 'fora' || this.vi.e !== 'fora' || this.t2.busca > 0 || this.ra.e !== 'fora' || J.jog.lugar === 'escada' || J.radio.ativo) { s.t = Math.max(s.t, 3); return; } s.t -= dt; if (s.t <= 0 && this.t < this.c.dur - 22) { const L = J.mundo.poleiros; s.arv = chao ? L.slice().sort((a, q) => Math.hypot(a.x - J.jog.x, a.z - J.jog.z) - Math.hypot(q.x - J.jog.x, q.z - J.jog.z))[1] : pega(L); s.e = 'chega'; s.t = 5.2; s.k = 0; s.ira = 0; const p = V3(s.arv.x, altura(s.arv.x, s.arv.z) + s.arv.H + 2, s.arv.z); s.p = p; Som.toca('olheira_canto', { em: p, v: 1.5, perto: 11, varia: .01 }); J.silencio = 1; J.dicaSolta('olheira', 'Canto triste. Apague todas as luzes.'); } }
    else if (s.e === 'chega') { s.t -= dt; s.k = Math.min(1, s.k + dt / 3.2); b.posa(dt, { arvore: s.arv, abre: 0, cam: J.cam, chega: suave(0, 1, s.k) }); if (s.t <= 0) { s.e = 'aberta'; s.t = c.aberta; Som.toca('olheira_olha', { em: s.p, v: 1.2, perto: 9 }); } }
    else if (s.e === 'aberta') { s.t -= dt; s.abre = Math.min(1, s.abre + dt * 2.2); const luz = J.temLuz(); s.ira = clamp(s.ira + (luz ? dt / c.ira : -dt * .25), 0, 1); if (s.ira > .3) J.medo = Math.max(J.medo, s.ira); if (J.vendo(s.p, .35)) this.viu('olheira'); b.posa(dt, { arvore: s.arv, abre: s.abre, ira: s.ira, cam: J.cam }); if (s.ira >= 1) J.morre('olheira'); else if (s.t <= 0) { s.e = 'vai'; s.k = 1; } }
    else if (s.e === 'vai') { s.abre = Math.max(0, s.abre - dt * 2); s.k -= dt / 2.4; b.posa(dt, { arvore: s.arv, abre: s.abre, cam: J.cam, chega: suave(0, 1, s.k) }); if (s.k <= 0) { b.some(); s.e = 'fora'; s.t = rnd(...c.entre); J.silencio = 0; } }
  }
  // ---------- quem bate no alçapão ----------
  visita(dt, cab) {
    const s = this.vi, J = this.J, V = this.c.visitas[s.i], p = V3(ESCADA.x, 0, ESCADA.z);
    if (s.e === 'fora') { if (!V) return; if (this.t < V.em * this.c.dur || !cab || this.es.e !== 'fora' || this.ocupada() || J.radio.ativo || J.falando || this.ra.e !== 'fora') return; s.e = 'sobe'; s.t = 6.5; s.som = .3; s.d = 0; }
    else if (s.e === 'sobe') { s.t -= dt; s.som -= dt; if (s.som <= 0) { s.d++; p.y = 2 + s.d * 1.6; Som.toca('degrau' + (1 + s.d % 3), { em: p, v: .75, perto: 4 }); s.som = V.falso ? pega([.42, .5, .95]) : .56; } if (s.t <= 0) { s.e = 'bate'; s.t = 19; s.senha = 0; s.forca = 0; s.rep = 0; Som.toca('batida_porta', { em: p.setY(Y0), v: 1 }); J.fala([['Voz no alçapão', V.falso ? pega(['Abre aí. Sou eu, o Tião.', 'Novato. Abre. Está frio aqui.', 'Sou eu. Sou o Tião. Sou eu.']) : 'Ô de casa! É o Tião. Trouxe bateria.']], V.falso ? 'b' : 'a'); } }
    else if (s.e === 'bate') { if (!cab) { s.t = Math.min(s.t, 3); } s.t -= dt; s.rep += dt; if (s.rep > 7) { s.rep = 0; Som.toca(V.falso && s.senha ? 'batida_errada' : 'batida_porta', { em: p.setY(Y0), v: 1 }); } if (V.falso && J.en.bat <= 0 && cab) { if (!s.solta) { s.solta = 1; s.t = Math.max(s.t, 9); J.aviso('A trava soltou. Fique em cima do alçapão!', 5); Som.toca('alcapao_abre', { em: p.setY(Y0), v: .7 }); } const em = Math.hypot(J.jog.x - ESCADA.x, J.jog.z - ESCADA.z) < 1; s.forca = Math.max(0, s.forca + (em ? -dt : dt)); s.bate = (s.bate || 0) - dt; if (s.bate <= 0) { s.bate = .9; Som.toca('batida_porta', { em: p.setY(Y0), v: 1, tom: .8 }); J.treme(em ? .35 : .15); } J.mundo.alcapao.rotation.x = em ? 0 : -.12 * Math.abs(Math.sin(this.t * 6)); J.medo = Math.max(J.medo, .6); if (s.forca > 8) { this.viu('compadre'); J.morre('compadre', 'compadreForca'); return; } } if (s.t <= 0) { J.mundo.alcapao.rotation.x = 0; s.solta = 0; s.e = 'desce'; s.t = 4; s.som = 0; s.d = 8; if (V.falso) { Som.toca('compadre_respira', { em: p.setY(Y0 - .5), v: 1 }); } else J.fala([['Tião', 'Está bem, novato. Vou deixar a bateria lá embaixo.']], 'a'); } }
    else if (s.e === 'desce') { s.t -= dt; s.som -= dt; if (s.som <= 0) { s.d--; Som.toca('degrau' + (1 + Math.abs(s.d) % 3), { em: p.setY(2 + Math.max(0, s.d) * 1.8), v: .6, perto: 4 }); s.som = .5; } if (s.t <= 0) { s.e = 'fora'; s.i++; J.b.tiao.some(); } }
    else if (s.e === 'aberto') { s.t -= dt; s.k = Math.min(1, (s.k || 0) + dt / 1.1); J.mundo.alcapao.rotation.x = -suave(0, 1, s.k) * 1.75; const b = J.b.tiao; b.pos.set(ESCADA.x, Y0 - 1.05, ESCADA.z - .02); b.g.rotation.y = vai(b.g.rotation.y, Math.atan2(J.jog.x - ESCADA.x, J.jog.z - ESCADA.z), 4, dt); b.passos.solto = true; b.vel.set(0, 0, 0); b.posa(dt, { olhar: J.cam.position, chao: Y0 - 1.05, fala: J.falando ? 1 : 0 }); if (s.t < 3.6 && !s.deu) { s.deu = 1; J.en.bat = Math.min(100, J.en.bat + 45); Som.toca('cabo_liga', { v: .8 }); J.aviso('Bateria: +45%'); if (!J.en.lamp) J.luminaria(true); } if (s.t <= 0) { s.e = 'fechando'; s.k = 1; Som.toca('alcapao_fecha', { em: p.setY(Y0), v: .9 }); b.some(); } }
    else if (s.e === 'fechando') { s.k -= dt * 3; J.mundo.alcapao.rotation.x = -Math.max(0, s.k) * 1.75; if (s.k <= 0) { s.e = 'desce'; s.t = 3.6; s.som = 0; s.d = 8; } }
  }
  pedeSenha() { const s = this.vi, V = this.c.visitas[s.i], J = this.J; if (s.senha) return; s.senha = 1; s.t = Math.max(s.t, 11); J.fala([['Você', 'A senha.'], ['Voz no alçapão', V.falso ? (V.senha ? V.senha + (V.senha === this.c.senha ? '.' : '... É ' + V.senha + '.') : pega(['A senha. A senha. A senha.', 'Senha? Sou eu. O Tião. Abre.'])) : this.c.senha + '. Está certo?']], V.falso ? 'b' : 'a'); this.viuVoz = 1; }
  abre() { const s = this.vi, V = this.c.visitas[s.i], J = this.J; Som.toca('alcapao_abre', { em: V3(ESCADA.x, Y0, ESCADA.z), v: 1 }); if (V.falso) { this.viu('compadre'); J.espera(.55, () => J.morre('compadre')); s.e = 'nada'; } else { s.e = 'aberto'; s.t = 7.5; s.k = 0; s.deu = 0; J.b.tiao.g.rotation.y = Math.atan2(J.jog.x - ESCADA.x, J.jog.z - ESCADA.z); J.fala(this.n === 2 ? [['Tião', 'Boa. Fez certo em perguntar.'], ['Tião', 'Liga aí. E não atende aquela torre.']] : [['Tião', 'Que chuva, rapaz. Toma, está cheia.'], ['Tião', 'Escuta... tem um cara igual a mim lá embaixo. Não abre pra ele.']], 'a'); } }
  // ---------- Compadre na mata ----------
  compadreChao(dt, chao) {
    const s = this.cc, J = this.J, b = J.b.compadre, jog = J.jog; if (this.vi.e === 'aberto') return;
    if (!chao) { if (s.e !== 'fora') { b.some(); s.e = 'fora'; } s.decidiu = false; return; }
    if (s.e === 'fora') { if (s.decidiu) return; s.decidiu = true; if (Math.random() > this.c.compadreChao) return; const P = TRILHAS.find(t => t.nome === 'gerador').P, k = pega([8, 10, 12, 13]), [x, z] = P[k], [a, q] = P[k + 1], n = Math.hypot(a - x, q - z), l = pega([1, -1]) * 5.2; b.pos.set(x - (q - z) / n * l, 0, z + (a - x) / n * l); b.pos.y = altura(b.pos.x, b.pos.z); b.passos.solto = true; s.e = 'acena'; s.luz = 0; s.disse = 0; b.g.rotation.y = Math.atan2(jog.x - b.pos.x, jog.z - b.pos.z); }
    const d = Math.hypot(b.pos.x - jog.x, b.pos.z - jog.z), cab = _w.copy(b.pos).setY(b.pos.y + 1.8).clone(), vira = Math.atan2(jog.x - b.pos.x, jog.z - b.pos.z); b.g.rotation.y += angulo(vira - b.g.rotation.y) * Math.min(1, dt * 1.6); b.vel.set(0, 0, 0); const m = J.mira(cab, .2);
    if (s.e === 'acena') { if (d < 13 && !s.disse) { s.disse = 1; J.fala([['Voz na mata', pega(['Novato! Me ajuda aqui. Torci o pé.', 'Ei, colega. Vem cá ver uma coisa.', 'É o Tião. Chega mais perto.'])]], 'b', cab); } if (m && d < 16) { s.luz += dt; if (s.luz > .7) { s.e = 'anda'; s.t = 4.6; Som.toca('compadre_respira', { em: cab, v: 1.2 }); Som.toca('sustinho', { v: .6 }); this.viu('compadre'); } } }
    else if (s.e === 'anda') { s.t -= dt; _v.set(jog.x - b.pos.x, 0, jog.z - b.pos.z).normalize(); b.vel.copy(_v).multiplyScalar(s.t > 0 && this.calmo(6) ? 1.5 : 0); b.pos.addScaledVector(b.vel, dt); b.pos.y = altura(b.pos.x, b.pos.z); J.medo = Math.max(J.medo, suave(10, 2, d)); if (s.t <= 0 && (!J.vendo(cab, .7) || s.t < -2.6)) { if (s.t < -2.6) J.piscar = .7; b.some(); s.e = 'foi'; return; } }
    else return; b.brilhoOlho(m ? 4 : .25); b.posa(dt, { olhar: J.cam.position, acena: s.e === 'acena' ? 1 : 0 }); if (d < 2.1) { this.viu('compadre'); J.morre('compadre', 'compadreChao'); }
  }
  // ---------- Guará-Cego ----------
  guara(dt, chao) {
    const s = this.gu, c = this.c.guara, J = this.J, b = J.b.guara, jog = J.jog; s.som -= dt;
    if (!chao) { if (b.g.visible) b.some(); s.on = false; if (s.som <= 0) { Som.toca(Math.random() < .6 ? 'guara_late' : 'guara_passos', { em: V3(rnd(-26, 26), 1, rnd(-26, 26)), v: .7, perto: 7 }); s.som = rnd(16, 30); } return; }
    if (!s.on) { s.on = true; const a = Math.atan2(jog.z, jog.x) + rnd(1.6, 4.6), r = rnd(22, 30); b.pos.set(Math.cos(a) * r, 0, Math.sin(a) * r); b.passos.solto = true; s.e = 'ronda'; s.som = 2; s.alvo.copy(b.pos); }
    b.g.scale.setScalar(1.12); const d = Math.hypot(b.pos.x - jog.x, b.pos.z - jog.z), ouve = jog.ruido * c.ouve; // ruido 0..1
    if (ouve > .12 && d < 5 + ouve * 24) { s.ouviu = Math.min(1, s.ouviu + dt * (ouve * 1.7) * (d < 9 ? 1.8 : 1)); if (s.ouviu > .55) { s.alvo.set(jog.x, 0, jog.z); if (s.e !== 'caça') { s.e = 'caça'; Som.toca('guara_late', { em: b.pos.clone().setY(b.pos.y + 1.6), v: 1.1, perto: 6 }); } s.t = 5; } } else s.ouviu = Math.max(0, s.ouviu - dt * .25);
    const da = Math.hypot(s.alvo.x - b.pos.x, s.alvo.z - b.pos.z); let v = 0; if (s.e === 'ronda') { s.busca = (s.busca || 0) + dt; if (da < 1.5 || s.busca > 9) { s.busca = 0; const a = rnd(0, TAU), g = Math.random() < .5 ? LUGAR.gerador : [0, 0], r = rnd(6, 17); s.alvo.set(g[0] + Math.cos(a) * r, 0, g[1] + Math.sin(a) * r); s.par = rnd(1, 3); } if (s.par > 0) s.par -= dt; else v = 1.7; } else if (s.e === 'caça') { if (da > 2.1 && d > 1.7) v = c.vel; else { s.t -= dt; if (s.t <= 0) { s.e = 'ronda'; s.ouviu = 0; s.par = 0; const a = Math.atan2(b.pos.z - jog.z, b.pos.x - jog.x) + rnd(-.7, .7); s.alvo.set(jog.x + Math.cos(a) * 15, 0, jog.z + Math.sin(a) * 15); } } }
    if (v) { _v.set(s.alvo.x - b.pos.x, 0, s.alvo.z - b.pos.z).normalize(); for (const o of s.e === 'ronda' ? [...J.mundo.solidos, { x: jog.x, z: jog.z, r: 1.6 }] : J.mundo.solidos) { const x = b.pos.x - o.x, z = b.pos.z - o.z, q = Math.hypot(x, z); if (q < o.r + 1 && q > .01) { _v.x += x / q * 1.2; _v.z += z / q * 1.2; } } _v.normalize(); const al = Math.atan2(_v.x, _v.z); b.g.rotation.y += clamp(angulo(al - b.g.rotation.y), -dt * 4.5, dt * 4.5); b.vel.set(Math.sin(b.g.rotation.y), 0, Math.cos(b.g.rotation.y)).multiplyScalar(v); b.pos.addScaledVector(b.vel, dt); } else b.vel.set(0, 0, 0);
    b.pos.y = altura(b.pos.x, b.pos.z); b.posa(dt, { fareja: v ? (s.e === 'ronda' ? .5 : 0) : 1, alerta: s.e === 'caça' ? 1 : s.ouviu, olhar: d < 9 ? J.cam.position : null }); if (d < 14 && J.vendo(_w.copy(b.pos).setY(b.pos.y + 1.6), .6)) this.viu('guara'); J.medo = Math.max(J.medo, suave(12, 3, d) * .9);
    if (s.som <= 0) { const p = b.pos.clone().setY(b.pos.y + 1); Som.toca(v > 3 ? 'guara_passos' : v ? pega(['guara_passos', 'guara_fareja']) : 'guara_fareja', { em: p, v: 1, perto: 4, tom: v > 3 ? 1.5 : 1 }); s.som = v > 3 ? 1.05 : rnd(1.8, 3.4); }
    if (d < 2.3 && jog.ruido > .12 || d < 1 && jog.velocidade > .25) J.morre('guara');
  }
  // ---------- mariposas ----------
  mariposas(dt, cab) {
    const s = this.ma, J = this.J, on = cab && (J.en.lamp && J.en.bat > 0 || J.luz); s.junta = clamp(s.junta + (on ? dt / this.c.mariposas.junta * (J.luz ? 1.7 : .32) : -dt / 3.4), 0, 1.35); const q = clamp((s.junta - .35) / .65, 0, 1); s.q = vai(s.q, q, 2, dt); if (q > .5) { this.viu('mariposas'); J.dicaSolta('mariposas', 'Mariposas na luz. Apague tudo por uns segundos.'); }
    const m = J.b.mariposas; m.m.visible = s.q > .02 && cab; m.u.uQ.value = s.q; if (J.luz) { m.u.uC.value.copy(J.cam.position).addScaledVector(J.frente, 2.1); m.u.uR.value = 1; } else { m.u.uC.value.copy(J.mundo.chama.position); m.u.uR.value = .55; } m.u.uLuz.value = on ? 1.7 : .06; Som.laco('mariposas', s.q * .55);
  }
  // ---------- tempestade ----------
  tempestade(dt) { const J = this.J; this.raio -= dt; if (this.raio <= 0) { this.raio = rnd(8, 19); this.clarao = 1; const longe = Math.random(); J.espera(.25 + longe * 1.8, () => Som.toca(longe < .45 ? 'trovao1' : 'trovao2', { v: longe < .45 ? 1 : .8, varia: .12 })); } if (this.clarao > 0) { this.clarao -= dt * 2.1; const f = this.clarao, k = f > .82 ? 1 : f > .7 ? .15 : f > .5 ? .8 : f * 1.4; J.clima.relampago(Math.max(0, k) * (J.op.clarao ? .22 : 1)); J.mundo.luzLonge(J.hemi, J.luzCeu); } }
  // ---------- Torre 2 ----------
  torre2(dt, cab, chao) {
    const s = this.t2, J = this.J, b = J.b.torre, k = this.t / this.c.dur, jog = J.jog; if (s.e === 'longe') { if (k > .2) { b.planta(s.x, s.z, this.c.torre[1], b.g.rotation.y, false); if (k > .27) { s.e = 'vem'; b.solto = true; s.d = this.c.torre[0]; Som.toca('torre_buzina', { em: V3(s.x, 10, s.z), v: 1.2, perto: 60, tom: .8 }); } } return; }
    const passos = [[.27, 96], [.36, 58], [.5, 40], [.62, 30], [.76, 22], [.9, 14.5], [1.1, 14]]; let alvo = 14; for (let i = 0; i < passos.length - 1; i++) if (k >= passos[i][0] && k < passos[i + 1][0]) alvo = lerp(passos[i][1], passos[i + 1][1], (k - passos[i][0]) / (passos[i + 1][0] - passos[i][0]));
    const busca = s.busca > 0; if (!busca) { s.d = vai(s.d, alvo, .8, dt); s.a += dt * .02 * (k > .5 ? 2 : 1); } const x = Math.cos(s.a) * s.d, z = Math.sin(s.a) * s.d, alt = altura(x, z) + 21.5, olhar = Math.atan2(jog.x - x, jog.z - z); s.yaw = s.yaw === undefined ? olhar : s.yaw + angulo(olhar - s.yaw) * Math.min(1, dt * .9);
    const pis = b.anda(dt, x, z, alt, s.yaw, { boca: busca ? 1 : .25 + suave(40, 15, s.d) * .3, inc: busca ? .2 : .06, olho: busca ? 1.5 : .5 }); if (pis) { Som.toca('torre_passo', { em: pis.pe, v: 1.3, perto: 22 }); J.treme(clamp(9 / s.d, .08, .5)); } if (s.d < 60 && J.vendo(b.pos, .5)) this.viu('torre2');
    const quando = this.c.pesadelo ? [.32, .45, .58, .7, .82, .93] : [.4, .56, .73, .9]; if (!busca && s.prox < quando.length && k > quando[s.prox] && this.es.e === 'fora' && (!this.ol || this.ol.e === 'fora') && this.vi.e === 'fora' && jog.lugar !== 'escada' && this.ra.e !== 'cabine') { s.prox++; s.busca = 12.5; s.visto = 0; Som.toca('torre_buzina', { em: b.pos, v: 1.3, perto: 40 }); J.dicaSolta('torre2', cab ? 'A buzina. Apague tudo e se abaixe.' : 'A buzina. Lanterna apagada, e não se mexa.'); }
    if (busca) { s.busca -= dt; const q = 12.5 - s.busca, on = q > 4 && s.busca > .8; J.fachoTorre(on, b, q, s); if (on) { const mostra = cab ? (jog.abaixado < .7 || J.temLuz()) : (J.temLuz() || jog.velocidade > .3); s.visto = clamp(s.visto + (mostra ? dt / 1.5 : -dt * .4), 0, 1); J.medo = Math.max(J.medo, .5 + s.visto * .5); if (s.visto >= 1) J.morre('torre2'); } if (s.busca <= 0) J.fachoTorre(false); }
  }
}
