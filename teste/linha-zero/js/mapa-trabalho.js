// Monta o mapa fora da tela, para o jogo não travar enquanto abre. Manda o andamento e, no fim, o mapa pronto.
import { Mapa } from './mapa.js';
const m = new Mapa(2214, 1); let u = 0; for (const k of m.etapas()) if (k - u > .01) postMessage({ k: u = k });
postMessage({ m: { ...m } }, [m.H, m.D, m.G, m.F, m.Pn, m.Cv, m.ocupa].map(a => a.buffer));
