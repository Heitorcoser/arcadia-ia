// Último Sinal · a planta da escola. Uma casa da grade = 2 m. Usada pelo jogo e pelo estúdio.
export const LADO = 2, COLS = 32, LINS = 24, ALTURA = 3.2, GROSSO = .16;
export const GRADE = [
  'UUUUUUU##MMMMMM..PPPPPP##CCCCCCC',
  'UUUUUUU##MMMMMM..PPPPPP##CCCCCCC',
  'UUUUUUUZZMMMMMM..PPPPPPDDCCCCCCC',
  'UUUUUUUZZMMMMMM..PPPPPPDDCCCCCCC',
  'UUUUUUUZZMMMMMM..PPPPPPDDCCCCCCC',
  'UUUUUUUZZMMMMMM..PPPPPPDDCCCCCCC',
  '................................',
  '................................',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  'LLLLLLL..JJJJJJJJKKKKKK..EEEEEEE',
  '................................',
  '................................',
  'AAAAAAABBSSSSSS..GGGGGGTTFFFFFFF',
  'AAAAAAABBSSSSSS..GGGGGGTTFFFFFFF',
  'AAAAAAABBSSSSSS..GGGGGGTTFFFFFFF',
  'AAAAAAABBSSSSSS..GGGGGGTTFFFFFFF',
  'AAAAAAA##SSSSSS..GGGGGG##FFFFFFF',
  'AAAAAAA##SSSSSS..GGGGGG##FFFFFFF'];
export const SALAS = {
  U: { nome: 'Música', cor: '#8a5fb0', chao: '#c9a26b' }, M: { nome: 'Matemática', cor: '#3f7fbf', chao: '#b98d5a' }, P: { nome: 'Português', cor: '#d9843b', chao: '#c49a62' },
  C: { nome: 'Ciências', cor: '#4f9a63', chao: '#dcd6c2' }, G: { nome: 'Geografia', cor: '#2f9aa0', chao: '#b98d5a' }, A: { nome: 'Artes', cor: '#d9557b', chao: '#d9c39a' },
  E: { nome: 'Quadra', cor: '#e0a92e', chao: '#3f8f72' }, L: { nome: 'Biblioteca', cor: '#8c4a32', chao: '#a87848' }, K: { nome: 'Cantina', cor: '#e8b53a', chao: '#e6dcc0' },
  S: { nome: 'Secretaria', cor: '#7d8f55', chao: '#c9b48a' }, F: { nome: 'Sala dos Professores', cor: '#b5493a', chao: '#a87848' }, J: { nome: 'Pátio', cor: '#e8dcb8', chao: '#cfae7c' },
  Z: { nome: 'Zelador', cor: '#8d8d86', chao: '#a9a091' }, D: { nome: 'Depósito', cor: '#9a8468', chao: '#a9a091' }, B: { nome: 'Banheiro', cor: '#79b7c4', chao: '#dfe6e2' }, T: { nome: 'Almoxarifado', cor: '#9a8468', chao: '#a9a091' },
  '.': { nome: 'Corredor', cor: '#3f9277', chao: '#c8583c' } };
// aberturas: [tipo, coluna, linha, lado]  lado 's' = parede de baixo daquela casa, 'l' = parede da direita
export const VAOS = [
  ['porta', 3, 5, 's', 'U'], ['porta', 11, 5, 's', 'M'], ['porta', 14, 3, 'l', 'M'], ['porta', 16, 3, 'l', 'P'], ['porta', 20, 5, 's', 'P'], ['porta', 28, 5, 's', 'C'], ['porta', 7, 5, 's', 'Z'], ['porta', 24, 5, 's', 'D'],
  ['porta', 3, 7, 's', 'L'], ['porta', 3, 15, 's', 'L'], ['porta', 6, 11, 'l', 'L'],
  ['arco', 12, 7, 's'], ['arco', 13, 7, 's'], ['arco', 12, 15, 's'], ['arco', 13, 15, 's'], ['arco', 8, 11, 'l'], ['arco', 8, 12, 'l'], ['arco', 16, 11, 'l'], ['arco', 16, 12, 'l'],
  ['porta', 22, 12, 'l', 'K'], ['porta', 24, 9, 'l', 'E'], ['porta', 24, 14, 'l', 'E'], ['porta', 28, 7, 's', 'E'], ['porta', 28, 15, 's', 'E'],
  ['porta', 3, 17, 's', 'A'], ['porta', 7, 17, 's', 'B'], ['porta', 11, 17, 's', 'S'], ['porta', 14, 20, 'l', 'S'], ['porta', 16, 20, 'l', 'G'], ['porta', 20, 17, 's', 'G'], ['porta', 24, 17, 's', 'T'], ['porta', 28, 17, 's', 'F'],
  ['fresta', 6, 3, 'l'], ['fresta', 8, 3, 'l'], ['fresta', 22, 3, 'l'], ['fresta', 24, 3, 'l'], ['fresta', 6, 20, 'l'], ['fresta', 8, 20, 'l'], ['fresta', 22, 20, 'l'], ['fresta', 24, 20, 'l'],
  ['fresta', 22, 9, 'l'], ['fresta', 16, 14, 'l']];
// paredes vazadas (cobogó): dá para ver através
export const COBOGO = new Set(['J.', '.J', 'KJ', 'JK']);
// portões de saída: posição do meio do vão, normal para dentro
export const PORTOES = [
  { id: 'N', nome: 'Portão Norte', x: 32, z: 0, nx: 0, nz: 1 }, { id: 'S', nome: 'Portão Sul', x: 32, z: 48, nx: 0, nz: -1 },
  { id: 'O', nome: 'Portão Oeste', x: 0, z: 14, nx: 1, nz: 0 }, { id: 'L', nome: 'Portão Leste', x: 64, z: 34, nx: -1, nz: 0 }];
export const INICIO = { x: 32, z: 44.5, giro: 0 };
// as sete mesas de carimbo
export const MESAS = [
  { id: 'M', x: 23, z: 3.2, vx: 0, vz: 1 }, { id: 'P', x: 40, z: 3.2, vx: 0, vz: 1 }, { id: 'C', x: 58, z: 3.4, vx: 0, vz: 1 }, { id: 'U', x: 6, z: 3.4, vx: 0, vz: 1 },
  { id: 'E', x: 57, z: 24, vx: -1, vz: 0 }, { id: 'A', x: 6, z: 44.6, vx: 0, vz: -1 }, { id: 'G', x: 40, z: 44.6, vx: 0, vz: -1 }];
export const letra = (c, l) => c < 0 || l < 0 || c >= COLS || l >= LINS ? '#' : GRADE[l][c];
export const salaEm = (x, z) => letra(Math.floor(x / LADO), Math.floor(z / LADO));
// lista de trechos de parede de 2 m: { x, z, eixo:'x'|'z', a, b, vao }  (eixo = direção em que a parede corre)
export function paredes() {
  const v = new Map(); for (const [t, c, l, lado, dono] of VAOS) v.set(c + ',' + l + lado, { t, dono });
  const o = [];
  for (let l = -1; l < LINS; l++) for (let c = 0; c < COLS; c++) { const a = letra(c, l), b = letra(c, l + 1); if (a !== b && !(a === '#' && b === '#')) o.push({ c, l, lado: 's', eixo: 'x', x: c * 2 + 1, z: (l + 1) * 2, a, b, vao: v.get(c + ',' + l + 's') }); }
  for (let l = 0; l < LINS; l++) for (let c = -1; c < COLS; c++) { const a = letra(c, l), b = letra(c + 1, l); if (a !== b && !(a === '#' && b === '#')) o.push({ c, l, lado: 'l', eixo: 'z', x: (c + 1) * 2, z: l * 2 + 1, a, b, vao: v.get(c + ',' + l + 'l') }); }
  for (const w of o) { w.vazada = COBOGO.has(w.a + w.b) && !w.vao; const p = PORTOES.find(p => Math.abs(p.x - w.x) < (p.nx ? .1 : 1.1) && Math.abs(p.z - w.z) < (p.nz ? .1 : 1.1)); if (p && (w.a === '#' || w.b === '#')) w.vao = { t: 'portao', dono: p.id }; }
  return o;
}
export const LARG = { porta: 1.6, fresta: 1.5, arco: 2, portao: 2 }, ALTO = { porta: 2.35, fresta: .95, arco: 2.75, portao: 2.8 };
