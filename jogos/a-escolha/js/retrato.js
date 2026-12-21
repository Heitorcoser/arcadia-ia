/* =========================================================================
   A ESCOLHA · retratos desenhados por código (rosto com queixo, pescoço,
   ombros, cabelo de verdade). Mudam com a idade, a herança e o humor.
   ========================================================================= */
'use strict';
(function () {
const { ri, pick, chance, clamp } = AE.u;

const PELES = ['#f9dcc8', '#f2c6a6', '#e3ad86', '#cd9168', '#ae744f', '#8e5a39', '#6e4128', '#4f2d1c'];
const CABELOS = ['#1d1511', '#3b2517', '#5c3b23', '#8b5b34', '#b27d4b', '#dcb67e', '#a9442b', '#e9dcc0'];
const OLHOS = ['#4a2e1c', '#6b4423', '#45703c', '#3b6aa0', '#6d7a83', '#262626'];
const ROUPAS = ['#2f5d62', '#c8553d', '#3d5a80', '#7d5ba6', '#e0a458', '#4f772d', '#9b2c4d', '#3a3a48', '#d9886b', '#5b8e7d', '#b56576', '#6c757d'];
const ESTILOS_M = ['curto', 'topete', 'raspado', 'cacheado', 'lateral', 'longo'];
const ESTILOS_F = ['longo', 'chanel', 'rabo', 'coque', 'cacheado', 'curto', 'franja'];
AE.CORES = { PELES, CABELOS, OLHOS, ROUPAS, ESTILOS_M, ESTILOS_F };

function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgb2hex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function tom(h, f) { const [r, g, b] = hex2rgb(h); return f < 0 ? rgb2hex(r * (1 + f), g * (1 + f), b * (1 + f)) : rgb2hex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f); }
function mistura(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
AE.tom = tom;

/* genes: sorteados ou herdados dos pais */
AE.genesAleatorios = function (g) {
  return {
    pele: ri(0, PELES.length - 1), cabelo: chance(.08) ? ri(5, 7) : ri(0, 4), olhos: pick([0, 0, 1, 1, 2, 3, 4, 5]),
    rosto: ri(0, 2), nariz: ri(0, 2), estilo: g === 'f' ? ri(0, ESTILOS_F.length - 1) : ri(0, ESTILOS_M.length - 2),
    barba: g === 'm' ? pick([0, 0, 1, 2, 3]) : 0, sardas: chance(.15), oculos: chance(.18), roupa: ri(0, ROUPAS.length - 1),
    calvo: g === 'm' && chance(.4)
  };
};
AE.genesHerdados = function (a, b, g) {
  const de = k => (chance(.5) ? a : b)[k];
  const pele = clamp(Math.round((a.pele + b.pele) / 2 + ri(-1, 1)), 0, PELES.length - 1);
  return {
    pele, cabelo: chance(.9) ? de('cabelo') : ri(0, 4), olhos: chance(.92) ? de('olhos') : ri(0, 5), rosto: de('rosto'), nariz: de('nariz'),
    estilo: g === 'f' ? ri(0, ESTILOS_F.length - 1) : ri(0, ESTILOS_M.length - 2), barba: g === 'm' ? pick([0, 0, 1, 2, 3]) : 0,
    sardas: chance(.5) ? de('sardas') : chance(.1), oculos: chance(.5) ? de('oculos') : chance(.12), roupa: ri(0, ROUPAS.length - 1),
    calvo: g === 'm' && (a.calvo || b.calvo ? chance(.55) : chance(.25))
  };
};

/* retrato: p = { g, idade, genes, humor(0-100), preso, morto } */
AE.retrato = function (p, opt = {}) {
  const G = p.genes || AE.genesAleatorios(p.g);
  const idade = p.idade || 0, g = p.g, bebe = idade < 3, crianca = idade < 13;
  const pele = PELES[G.pele] || PELES[2], peleS = tom(pele, -0.14), peleL = tom(pele, 0.1);
  let cab = CABELOS[G.cabelo] || CABELOS[1];
  if (idade > 42) cab = mistura(cab, '#cfcfcf', clamp((idade - 42) / 34, 0, 0.92));
  const cabS = tom(cab, -0.22), olho = OLHOS[G.olhos] || OLHOS[0];
  const roupa = p.preso ? '#d9822b' : (ROUPAS[G.roupa] || ROUPAS[0]);
  const humor = p.humor == null ? 60 : p.humor;
  const estilo = g === 'f' ? ESTILOS_F[G.estilo % ESTILOS_F.length] : ESTILOS_M[G.estilo % ESTILOS_M.length];
  const careca = g === 'm' && G.calvo && idade > 38 && (idade > 55 || G.estilo % 2 === 0);

  // medidas do rosto (crianças: rosto mais redondo e olhos maiores)
  const w = bebe ? 27 : crianca ? 25 : 23.5;
  const top = bebe ? 30 : crianca ? 27 : 25;
  const chinY = bebe ? 82 : crianca ? 82 : 84;
  const mid = bebe ? 58 : 55;
  const jaw = [0.62, 0.78, 0.5][G.rosto || 0] * (crianca ? 1.12 : 1) * (g === 'f' ? 0.92 : 1);
  const L = 60 - w, Rr = 60 + w;
  const rosto = `M${L} ${mid} C${L} ${top + 5} ${L + w * 0.38} ${top} 60 ${top} C${Rr - w * 0.38} ${top} ${Rr} ${top + 5} ${Rr} ${mid} C${Rr} ${mid + 15} ${60 + w * jaw} ${chinY - 5} 60 ${chinY} C${60 - w * jaw} ${chinY - 5} ${L} ${mid + 15} ${L} ${mid}Z`;
  const olhoY = bebe ? 61 : crianca ? 59 : 57, olhoDX = bebe ? 10 : 9.5, olhoR = bebe ? 3.6 : crianca ? 3.2 : 2.7;
  let s = `<svg viewBox="0 0 120 120" class="retrato ${opt.cls || ''}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
  if (opt.fundo !== false) s += `<circle cx="60" cy="60" r="60" fill="${opt.fundo || '#e8dfd0'}"/>`;
  s += `<clipPath id="cl${opt.id || 'r'}"><circle cx="60" cy="60" r="60"/></clipPath><g clip-path="url(#cl${opt.id || 'r'})">`;

  // cabelo de trás (compridos)
  if (!careca && !bebe) {
    if (estilo === 'longo') s += `<path d="M${L - 4} ${mid - 6} C${L - 8} ${top - 6} ${Rr + 8} ${top - 6} ${Rr + 4} ${mid - 6} L${Rr + 7} ${idade > 60 ? 92 : 104} Q60 ${idade > 60 ? 100 : 112} ${L - 7} ${idade > 60 ? 92 : 104}Z" fill="${cabS}"/>`;
    if (estilo === 'cacheado') s += `<g fill="${cabS}">${[[L - 2, mid], [Rr + 2, mid], [L - 4, mid + 12], [Rr + 4, mid + 12], [L, mid + 22], [Rr, mid + 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`;
    if (estilo === 'rabo') s += `<path d="M${Rr - 4} ${top + 10} C${Rr + 18} ${top + 8} ${Rr + 16} ${mid + 30} ${Rr + 6} ${mid + 40} C${Rr + 8} ${mid + 22} ${Rr + 4} ${top + 22} ${Rr - 6} ${top + 18}Z" fill="${cabS}"/>`;
    if (estilo === 'coque') s += `<circle cx="60" cy="${top - 7}" r="10" fill="${cab}"/><circle cx="57" cy="${top - 10}" r="3" fill="${tom(cab, .18)}" opacity=".5"/>`;
    if (estilo === 'chanel') s += `<path d="M${L - 5} ${mid - 8} C${L - 8} ${top - 6} ${Rr + 8} ${top - 6} ${Rr + 5} ${mid - 8} L${Rr + 6} ${mid + 20} Q${Rr} ${mid + 25} ${Rr - 4} ${mid + 21} L${L + 4} ${mid + 21} Q${L} ${mid + 25} ${L - 6} ${mid + 20}Z" fill="${cabS}"/>`;
  }

  // corpo e pescoço
  if (bebe) {
    s += `<path d="M24 120 C26 101 42 93 60 93 C78 93 94 101 96 120Z" fill="${tom(roupa, .35)}"/><path d="M50 95 Q60 102 70 95" fill="none" stroke="${tom(roupa, -.1)}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else {
    const ombro = crianca ? 22 : g === 'f' ? 18 : 12;
    s += `<path d="M53 ${chinY - 10} L52 96 Q60 101 68 96 L67 ${chinY - 10}Z" fill="${peleS}"/>`;
    s += `<path d="M${ombro} 122 C${ombro + 2} 104 ${36} 94 52 93 Q60 99 68 93 C${84} 94 ${120 - ombro - 2} 104 ${120 - ombro} 122Z" fill="${roupa}"/>`;
    if (p.preso) s += `<path d="M30 108h60M26 116h68" stroke="${tom(roupa, -.25)}" stroke-width="2"/>`;
    else if (idade > 22 && g === 'm' && G.roupa % 3 === 0) s += `<path d="M52 93 L60 104 L68 93" fill="#f4f1ea"/><path d="M58.4 98 L61.6 98 L62.6 116 L60 119 L57.4 116Z" fill="${tom(roupa, -.35)}"/>`;
    else s += `<path d="M52 93 Q60 102 68 93" fill="none" stroke="${tom(roupa, -.2)}" stroke-width="2.2"/>`;
  }

  // orelhas, rosto
  s += `<ellipse cx="${L + 1}" cy="${olhoY + 3}" rx="4.2" ry="6" fill="${peleS}"/><ellipse cx="${Rr - 1}" cy="${olhoY + 3}" rx="4.2" ry="6" fill="${peleS}"/>`;
  s += `<path d="${rosto}" fill="${pele}"/>`;
  s += `<path d="M${L + 4} ${mid + 6} C${L + 6} ${mid + 18} ${60 - w * jaw} ${chinY - 8} 60 ${chinY - 2}" fill="none" stroke="${peleS}" stroke-width="1.2" opacity=".35"/>`;
  if (crianca || g === 'f') s += `<ellipse cx="${60 - 14}" cy="${olhoY + 11}" rx="4.6" ry="2.6" fill="#e9837a" opacity=".22"/><ellipse cx="${60 + 14}" cy="${olhoY + 11}" rx="4.6" ry="2.6" fill="#e9837a" opacity=".22"/>`;
  if (G.sardas) s += `<g fill="${tom(pele, -.3)}" opacity=".5">${[[-13, 9], [-10, 11], [-15, 12], [12, 9], [10, 12], [15, 11], [-2, 8], [2, 9]].map(([x, y]) => `<circle cx="${60 + x}" cy="${olhoY + y}" r=".8"/>`).join('')}</g>`;

  // rugas
  if (idade > 52) {
    const op = clamp((idade - 50) / 40, .2, .7);
    s += `<g fill="none" stroke="${tom(pele, -.28)}" stroke-width="1" stroke-linecap="round" opacity="${op}">`;
    s += `<path d="M${60 - 9} ${top + 12} Q60 ${top + 10} ${60 + 9} ${top + 12}"/><path d="M${60 - 12} ${top + 16} Q60 ${top + 14} ${60 + 12} ${top + 16}"/>`;
    s += `<path d="M${60 - olhoDX - 7} ${olhoY - 1} l-2.5 -1.2M${60 - olhoDX - 7} ${olhoY + 1.5} l-2.5 1.2M${60 + olhoDX + 7} ${olhoY - 1} l2.5 -1.2M${60 + olhoDX + 7} ${olhoY + 1.5} l2.5 1.2"/>`;
    if (idade > 66) s += `<path d="M${60 - 9} ${olhoY + 11} Q${60 - 11} ${olhoY + 17} ${60 - 8} ${olhoY + 21}M${60 + 9} ${olhoY + 11} Q${60 + 11} ${olhoY + 17} ${60 + 8} ${olhoY + 21}"/>`;
    s += `</g>`;
  }

  // olhos
  const fechado = p.morto;
  for (const lado of [-1, 1]) {
    const cx = 60 + lado * olhoDX;
    if (fechado) { s += `<path d="M${cx - 4} ${olhoY} Q${cx} ${olhoY + 2.5} ${cx + 4} ${olhoY}" fill="none" stroke="#2a1d16" stroke-width="1.4" stroke-linecap="round"/>`; continue; }
    s += `<ellipse cx="${cx}" cy="${olhoY}" rx="${olhoR + 2}" ry="${olhoR + .6}" fill="#fbfaf7"/>`;
    s += `<circle cx="${cx}" cy="${olhoY + .2}" r="${olhoR}" fill="${olho}"/><circle cx="${cx}" cy="${olhoY + .2}" r="${olhoR * .5}" fill="#15100c"/><circle cx="${cx + olhoR * .35}" cy="${olhoY - olhoR * .35}" r="${olhoR * .28}" fill="#fff"/>`;
    s += `<path d="M${cx - olhoR - 2.2} ${olhoY - .3} Q${cx} ${olhoY - olhoR - 2.4} ${cx + olhoR + 2.2} ${olhoY - .3}" fill="none" stroke="${tom(pele, -.45)}" stroke-width="1.3" stroke-linecap="round"/>`;
    if (g === 'f' && !bebe) s += `<path d="M${cx + lado * (olhoR + 2)} ${olhoY - .8} l${lado * 2} -1.6M${cx + lado * (olhoR + .8)} ${olhoY - 2} l${lado * 1.4} -1.9" stroke="#1d1511" stroke-width="1" stroke-linecap="round"/>`;
  }
  // sobrancelhas (mudam com o humor)
  const sob = humor < 30 ? 1.8 : humor > 75 ? -0.8 : 0;
  const sobEsp = g === 'm' && !crianca ? 2.3 : 1.6, sobCor = idade > 60 ? tom(cab, -.1) : cabS;
  if (!bebe) for (const lado of [-1, 1]) {
    const cx = 60 + lado * olhoDX, y = olhoY - olhoR - 4.6;
    s += `<path d="M${cx - lado * 5} ${y + 1 + (lado === -1 ? sob : 0)} Q${cx} ${y - 1.6} ${cx + lado * 5} ${y + .8 + (lado === 1 ? sob : 0)}" fill="none" stroke="${sobCor}" stroke-width="${sobEsp}" stroke-linecap="round"/>`;
  }
  // nariz
  const nY = olhoY + (bebe ? 8 : 9);
  const nar = [`M59 ${nY - 5} Q57 ${nY + 1} 58.5 ${nY + 2} Q60.5 ${nY + 3} 62 ${nY + 1.6}`, `M59.5 ${nY - 6} Q56.5 ${nY + 1.5} 58 ${nY + 2.5} Q60.5 ${nY + 3.6} 63 ${nY + 1.8}`, `M60 ${nY - 4} Q58 ${nY + 1} 59 ${nY + 1.8} Q60.5 ${nY + 2.4} 61.6 ${nY + 1.2}`][G.nariz || 0];
  s += `<path d="${nar}" fill="none" stroke="${tom(pele, -.32)}" stroke-width="1.3" stroke-linecap="round"/>`;
  // boca (o humor muda a boca)
  const bY = nY + (bebe ? 8 : 9.5), bW = bebe ? 4.5 : 6;
  const labio = g === 'f' && idade > 14 ? '#b4565a' : tom(pele, -.38);
  if (p.morto) s += `<path d="M${60 - bW + 1} ${bY} L${60 + bW - 1} ${bY}" stroke="${labio}" stroke-width="1.5" stroke-linecap="round"/>`;
  else if (humor > 82) s += `<path d="M${60 - bW - 1} ${bY - 1} Q60 ${bY + 7} ${60 + bW + 1} ${bY - 1}Z" fill="#7a2e2e"/><path d="M${60 - bW} ${bY - .6} Q60 ${bY + 1.4} ${60 + bW} ${bY - .6}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
  else if (humor > 55) s += `<path d="M${60 - bW} ${bY} Q60 ${bY + 4.5} ${60 + bW} ${bY}" fill="none" stroke="${labio}" stroke-width="1.7" stroke-linecap="round"/>`;
  else if (humor > 30) s += `<path d="M${60 - bW + .5} ${bY + 1} Q60 ${bY + 2} ${60 + bW - .5} ${bY + 1}" fill="none" stroke="${labio}" stroke-width="1.6" stroke-linecap="round"/>`;
  else s += `<path d="M${60 - bW} ${bY + 3} Q60 ${bY - 1.5} ${60 + bW} ${bY + 3}" fill="none" stroke="${labio}" stroke-width="1.6" stroke-linecap="round"/>`;

  // barba
  if (g === 'm' && idade >= 18 && G.barba) {
    if (G.barba === 1) s += `<path d="M${L + 3} ${mid + 6} C${L + 6} ${mid + 22} ${60 - w * jaw} ${chinY - 3} 60 ${chinY} C${60 + w * jaw} ${chinY - 3} ${Rr - 6} ${mid + 22} ${Rr - 3} ${mid + 6} C${Rr - 8} ${mid + 14} ${60 + 12} ${bY + 4} 60 ${bY + 4} C${60 - 12} ${bY + 4} ${L + 8} ${mid + 14} ${L + 3} ${mid + 6}Z" fill="${cab}" opacity=".28"/>`;
    if (G.barba === 2) s += `<path d="M${L + 2} ${mid + 2} C${L + 4} ${mid + 24} ${60 - w * jaw} ${chinY + 3} 60 ${chinY + 4} C${60 + w * jaw} ${chinY + 3} ${Rr - 4} ${mid + 24} ${Rr - 2} ${mid + 2} C${Rr - 6} ${mid + 12} ${60 + 11} ${bY + 6} 60 ${bY + 6} C${60 - 11} ${bY + 6} ${L + 6} ${mid + 12} ${L + 2} ${mid + 2}Z" fill="${cab}"/><path d="M${60 - bW - 1} ${bY - 3.5} Q60 ${bY - 6} ${60 + bW + 1} ${bY - 3.5} Q60 ${bY - 2.4} ${60 - bW - 1} ${bY - 3.5}Z" fill="${cab}"/>`;
    if (G.barba === 3) s += `<path d="M${60 - bW - 2} ${bY - 2.5} Q60 ${bY - 7} ${60 + bW + 2} ${bY - 2.5} Q60 ${bY - 3.4} ${60 - bW - 2} ${bY - 2.5}Z" fill="${cab}"/>`;
  }

  // cabelo da frente
  if (bebe) s += `<path d="M58 ${top + 1} C55 ${top - 7} 63 ${top - 9} 64 ${top - 3}" fill="none" stroke="${cab}" stroke-width="2.6" stroke-linecap="round"/>`;
  else if (careca) s += `<path d="M${L - 1} ${mid - 2} C${L - 2} ${mid - 14} ${L + 3} ${top + 10} ${L + 6} ${top + 10} L${L + 4} ${mid + 2}Z" fill="${cab}"/><path d="M${Rr + 1} ${mid - 2} C${Rr + 2} ${mid - 14} ${Rr - 3} ${top + 10} ${Rr - 6} ${top + 10} L${Rr - 4} ${mid + 2}Z" fill="${cab}"/>`;
  else {
    const T = top - 4, cap = (fr) => `M${L - 2.5} ${mid - 1} C${L - 5} ${top - 17} ${Rr + 5} ${top - 17} ${Rr + 2.5} ${mid - 1} ${fr} Z`;
    let d;
    switch (estilo) {
      case 'topete': d = cap(`C${Rr - 2} ${top + 6} ${Rr - 10} ${top + 9} 60 ${top + 8} C${60 - 8} ${top + 7} ${L + 6} ${top + 12} ${L - 2.5} ${mid - 1}`) + `M${60 - 12} ${T + 1} C${60 - 8} ${T - 9} ${60 + 14} ${T - 9} ${60 + 16} ${T + 2}Z`; break;
      case 'raspado': d = cap(`C${Rr - 1} ${top + 4} ${60 + 10} ${top + 2} 60 ${top + 2} C${60 - 10} ${top + 2} ${L + 1} ${top + 4} ${L - 2.5} ${mid - 1}`); break;
      case 'lateral': d = cap(`C${Rr - 1} ${top + 10} ${60 + 14} ${top + 6} ${60 - 4} ${top + 4} C${60 - 12} ${top + 8} ${L + 3} ${top + 14} ${L - 2.5} ${mid - 1}`); break;
      case 'franja': d = cap(`C${Rr} ${top + 18} ${60 + 10} ${top + 16} 60 ${top + 16} C${60 - 10} ${top + 16} ${L} ${top + 18} ${L - 2.5} ${mid - 1}`); break;
      case 'chanel': d = cap(`C${Rr - 1} ${top + 14} ${60 + 16} ${top + 8} ${60 + 2} ${top + 6} C${60 - 14} ${top + 10} ${L + 1} ${top + 16} ${L - 2.5} ${mid - 1}`); break;
      case 'longo': d = cap(`C${Rr - 2} ${top + 12} ${60 + 6} ${top + 4} 60 ${top + 6} C${60 - 6} ${top + 4} ${L + 2} ${top + 12} ${L - 2.5} ${mid - 1}`); break;
      default: d = cap(`C${Rr - 2} ${top + 9} ${60 + 12} ${top + 6} 60 ${top + 7} C${60 - 12} ${top + 6} ${L + 2} ${top + 10} ${L - 2.5} ${mid - 1}`);
    }
    if (estilo === 'cacheado') {
      s += `<g fill="${cab}">${[[L, mid - 4], [L + 4, top + 8], [L + 12, top + 1], [60, top - 3], [Rr - 12, top + 1], [Rr - 4, top + 8], [Rr, mid - 4], [60 - 6, top + 6], [60 + 7, top + 6]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 8 : 9}"/>`).join('')}</g>`;
      s += `<g fill="${tom(cab, .14)}" opacity=".35">${[[L + 12, top], [60 + 4, top - 4], [Rr - 8, top + 4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`;
    } else {
      s += `<path d="${d}" fill="${cab}"/>`;
      s += `<path d="M${60 - 12} ${top - 3} Q60 ${top - 6.5} ${60 + 12} ${top - 2}" fill="none" stroke="${tom(cab, .22)}" stroke-width="2" stroke-linecap="round" opacity=".45"/>`;
    }
  }

  // óculos
  if (G.oculos && idade > 8) {
    const gc = '#2b2420';
    s += `<g fill="none" stroke="${gc}" stroke-width="1.5"><rect x="${60 - olhoDX - 6.5}" y="${olhoY - 4.6}" width="13" height="9.6" rx="3.6"/><rect x="${60 + olhoDX - 6.5}" y="${olhoY - 4.6}" width="13" height="9.6" rx="3.6"/><path d="M${60 - olhoDX + 6.5} ${olhoY - 1} Q60 ${olhoY - 3} ${60 + olhoDX - 6.5} ${olhoY - 1}M${60 - olhoDX - 6.5} ${olhoY - 1} L${L + 1} ${olhoY - 2}M${60 + olhoDX + 6.5} ${olhoY - 1} L${Rr - 1} ${olhoY - 2}"/></g>`;
    s += `<path d="M${60 - olhoDX - 4} ${olhoY - 2.6} l3 -1" stroke="#fff" stroke-width="1" opacity=".6"/>`;
  }
  if (opt.coroa) s += `<path d="M${60 - 14} ${top - 2} L${60 - 16} ${top - 16} L${60 - 7} ${top - 9} L60 ${top - 19} L${60 + 7} ${top - 9} L${60 + 16} ${top - 16} L${60 + 14} ${top - 2}Z" fill="#e6b422" stroke="#9c7408" stroke-width="1"/>`;
  s += `</g></svg>`;
  return s;
};

/* retrato de bicho de estimação (desenhos simples, não emoji) */
AE.retratoPet = function (tipo, cor = '#b98a5e') {
  const c2 = tom(cor, -.25);
  const base = `<svg viewBox="0 0 120 120" class="retrato" aria-hidden="true"><circle cx="60" cy="60" r="60" fill="#e8dfd0"/>`;
  const olhos = (y, dx = 11) => `<circle cx="${60 - dx}" cy="${y}" r="3.4" fill="#1b130f"/><circle cx="${60 + dx}" cy="${y}" r="3.4" fill="#1b130f"/><circle cx="${61 - dx}" cy="${y - 1.2}" r="1" fill="#fff"/><circle cx="${61 + dx}" cy="${y - 1.2}" r="1" fill="#fff"/>`;
  let s = '';
  if (tipo === 'gato') s = `<path d="M30 52 L34 24 L50 40 L70 40 L86 24 L90 52 C92 80 78 94 60 94 C42 94 28 80 30 52Z" fill="${cor}"/><path d="M36 30 L46 40 M84 30 L74 40" stroke="${c2}" stroke-width="3"/>${olhos(60, 13)}<path d="M57 70 L63 70 L60 74Z" fill="#d97b86"/><path d="M60 74 Q55 79 51 76 M60 74 Q65 79 69 76" fill="none" stroke="#3a2a22" stroke-width="1.4"/><path d="M40 72 L24 70 M40 76 L25 79 M80 72 L96 70 M80 76 L95 79" stroke="#3a2a22" stroke-width="1"/>`;
  else if (tipo === 'coelho') s = `<ellipse cx="48" cy="28" rx="7" ry="22" fill="${cor}"/><ellipse cx="72" cy="28" rx="7" ry="22" fill="${cor}"/><ellipse cx="48" cy="30" rx="3" ry="15" fill="#e9a6ae"/><ellipse cx="72" cy="30" rx="3" ry="15" fill="#e9a6ae"/><ellipse cx="60" cy="68" rx="28" ry="26" fill="${cor}"/>${olhos(64, 11)}<path d="M57 74 L63 74 L60 77Z" fill="#d97b86"/><path d="M57 81h6" stroke="#fff" stroke-width="3"/>`;
  else if (tipo === 'passaro') s = `<ellipse cx="60" cy="66" rx="27" ry="30" fill="${cor}"/><path d="M60 36 C56 24 64 20 66 30" fill="${c2}"/>${olhos(60, 10)}<path d="M54 70 L66 70 L60 82Z" fill="#f0a23b"/><path d="M33 72 C22 80 28 96 42 90" fill="${c2}"/>`;
  else if (tipo === 'tartaruga') s = `<ellipse cx="60" cy="78" rx="34" ry="20" fill="#5f7d3a"/><path d="M38 76 L50 66 L70 66 L82 76 L70 88 L50 88Z" fill="none" stroke="#3f5626" stroke-width="2"/><ellipse cx="60" cy="48" rx="16" ry="15" fill="#9db36c"/>${olhos(46, 7)}<path d="M55 54 Q60 58 65 54" fill="none" stroke="#3a2a22" stroke-width="1.4"/>`;
  else if (tipo === 'peixe') s = `<path d="M24 62 C36 38 76 36 90 62 C76 86 36 86 24 62Z" fill="${cor}"/><path d="M88 62 L106 46 L104 78Z" fill="${c2}"/><circle cx="42" cy="58" r="4" fill="#1b130f"/><circle cx="43" cy="57" r="1.2" fill="#fff"/><path d="M58 48 C62 58 62 66 58 76" fill="none" stroke="${c2}" stroke-width="2"/>`;
  else if (tipo === 'cavalo') s = `<path d="M44 30 L50 18 L54 32 C70 30 84 44 82 64 L80 96 L48 96 C44 80 32 76 34 58 C35 46 38 38 44 30Z" fill="${cor}"/><path d="M50 30 C62 26 70 34 66 48" fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"/><circle cx="52" cy="50" r="3.2" fill="#1b130f"/><ellipse cx="42" cy="68" rx="9" ry="7" fill="${c2}"/><circle cx="40" cy="67" r="1.3" fill="#1b130f"/>`;
  else if (tipo === 'cobra') s = `<path d="M30 92 C20 70 50 70 60 80 C72 92 98 86 90 66 C84 52 60 58 56 44" fill="none" stroke="${cor}" stroke-width="14" stroke-linecap="round"/><ellipse cx="56" cy="40" rx="11" ry="9" fill="${cor}"/><circle cx="52" cy="38" r="2.4" fill="#1b130f"/><circle cx="60" cy="38" r="2.4" fill="#1b130f"/><path d="M56 49 L56 55 M56 55 L53 58 M56 55 L59 58" stroke="#d9455f" stroke-width="1.5"/>`;
  else if (tipo === 'hamster') s = `<ellipse cx="60" cy="68" rx="32" ry="27" fill="${cor}"/><circle cx="38" cy="44" r="8" fill="${cor}"/><circle cx="82" cy="44" r="8" fill="${cor}"/><circle cx="38" cy="44" r="4" fill="#e9a6ae"/><circle cx="82" cy="44" r="4" fill="#e9a6ae"/><ellipse cx="60" cy="76" rx="18" ry="13" fill="#f3e6d3"/>${olhos(60, 12)}<path d="M57 70 L63 70 L60 73Z" fill="#d97b86"/>`;
  else s = `<path d="M30 40 C26 26 40 22 44 36 M90 40 C94 26 80 22 76 36" fill="${c2}" stroke="${c2}" stroke-width="10" stroke-linecap="round"/><path d="M32 54 C32 36 88 36 88 54 C90 80 76 94 60 94 C44 94 30 80 32 54Z" fill="${cor}"/><ellipse cx="60" cy="76" rx="16" ry="12" fill="${tom(cor, .35)}"/>${olhos(58, 13)}<ellipse cx="60" cy="70" rx="6" ry="4.4" fill="#1b130f"/><path d="M60 74 Q55 82 50 78 M60 74 Q65 82 70 78" fill="none" stroke="#3a2a22" stroke-width="1.4"/>`;
  return base + s + '</svg>';
};
})();
