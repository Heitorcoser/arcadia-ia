import * as P from '../js/planta.js'; import { writeFileSync } from 'fs';
writeFileSync(process.argv[2], JSON.stringify({ PAREDES: P.PAREDES, COMODOS: P.COMODOS, PORTAS: P.PORTAS, MOVEIS: P.MOVEIS, OBJ_RUA: P.OBJ_RUA, MUROS: P.MUROS, ESC: P.ESC, PISO1: P.PISO1, TETO0: P.TETO0, TETO1: P.TETO1, ESP: P.ESP, RUA: P.RUA, CAMAS: P.CAMAS }));
