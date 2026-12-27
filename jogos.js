/* =========================================================================
   ARCÁDIA IA — Catálogo de jogos
   Para adicionar um jogo novo: crie a pasta em /jogos/<id>/index.html
   e acrescente um objeto neste array. A nota (estrelas) é sua: ela é dada
   na própria plataforma e fica salva no navegador.
   ========================================================================= */

const CAPA_CASA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="glow" cx="50%" cy="52%" r="38%">
      <stop offset="0" stop-color="#d8955a" stop-opacity=".55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#070505"/><stop offset="1" stop-color="#2b1f17"/></linearGradient>
    <linearGradient id="wr" x1="1" x2="0"><stop offset="0" stop-color="#070505"/><stop offset="1" stop-color="#2b1f17"/></linearGradient>
    <linearGradient id="fl" x1="0" x2="0" y1="1" y2="0"><stop offset="0" stop-color="#040303"/><stop offset="1" stop-color="#2e1f15"/></linearGradient>
    <linearGradient id="ce" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#030202"/><stop offset="1" stop-color="#1d1410"/></linearGradient>
    <radialGradient id="vig" cx="50%" cy="50%" r="72%">
      <stop offset=".5" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".96"/>
    </radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  </defs>
  <rect width="640" height="360" fill="#050404"/>
  <polygon points="0,0 640,0 362,128 278,128" fill="url(#ce)"/>
  <polygon points="0,0 278,128 278,232 0,360" fill="url(#wl)"/>
  <polygon points="640,0 362,128 362,232 640,360" fill="url(#wr)"/>
  <polygon points="0,360 278,232 362,232 640,360" fill="url(#fl)"/>
  <g stroke="#1a110c" stroke-width="2" opacity=".8">
    <line x1="0" y1="250" x2="278" y2="196"/><line x1="640" y1="250" x2="362" y2="196"/>
    <line x1="150" y1="360" x2="300" y2="232"/><line x1="490" y1="360" x2="340" y2="232"/>
    <line x1="320" y1="360" x2="320" y2="232"/>
  </g>
  <polygon points="118,112 172,128 172,282 118,306" fill="#030202"/>
  <polygon points="522,112 468,128 468,282 522,306" fill="#030202"/>
  <rect x="278" y="128" width="84" height="104" fill="#1a120d"/>
  <rect x="302" y="150" width="36" height="82" fill="#d99c5c" opacity=".9"/>
  <polygon points="302,232 338,232 400,330 240,330" fill="#d99c5c" opacity=".10"/>
  <rect width="640" height="360" fill="url(#glow)"/>
  <g fill="#0b0605">
    <ellipse cx="320" cy="166" rx="5.2" ry="7.4"/>
    <path d="M313.5 175 Q320 172 326.5 175 L328 204 L324.6 232 L321.8 232 L320 208 L318.2 232 L315.4 232 L312 204 Z"/>
    <path d="M314 177 L308.6 214 L310.6 215 L316.4 184 Z"/>
    <path d="M326 177 L331.4 214 L329.4 215 L323.6 184 Z"/>
  </g>
  <g fill="none" stroke="#3b2a1d" stroke-width="3">
    <rect x="470" y="118" width="38" height="50" transform="rotate(188 489 143)"/>
    <rect x="44" y="96" width="34" height="46" transform="rotate(-9 61 119)"/>
  </g>
  <text x="560" y="214" fill="#5a1a12" font-family="Georgia,serif" font-size="18" font-style="italic" transform="rotate(-14 560 214)" opacity=".7">volte</text>
  <rect width="640" height="360" filter="url(#grain)" opacity=".2"/>
  <rect width="640" height="360" fill="url(#vig)"/>
</svg>`;


const CAPA_DESEJOS = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="ceu" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#6a3fd0"/><stop offset="1" stop-color="#1b1033"/></radialGradient>
    <linearGradient id="chao" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f6e3c0"/><stop offset="1" stop-color="#e9c98f"/></linearGradient>
    <radialGradient id="luz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd166" stop-opacity=".9"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#ceu)"/>
  <ellipse cx="320" cy="292" rx="330" ry="96" fill="#5b3f8c"/>
  <ellipse cx="320" cy="286" rx="300" ry="80" fill="url(#chao)"/>
  <ellipse cx="320" cy="286" rx="120" ry="30" fill="none" stroke="#c9945a" stroke-opacity=".35" stroke-width="4"/>
  <circle cx="320" cy="120" r="95" fill="url(#luz)"/>
  <text x="320" y="150" font-size="96" text-anchor="middle">🧞</text>
  <g font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="22">
    <rect x="186" y="28" width="268" height="40" rx="20" fill="#271650" stroke="#ffd166" stroke-width="3"/>
    <text x="320" y="56" text-anchor="middle"><tspan fill="#ffd166">vire</tspan><tspan fill="#ffffff"> </tspan><tspan fill="#4cc9f0">borboleta</tspan><tspan fill="#80ed99"> 10s</tspan></text>
  </g>
  <g font-size="46" text-anchor="middle">
    <text x="150" y="290">🦋</text><text x="230" y="320">😎</text><text x="410" y="318">🐉</text><text x="500" y="292">🐔</text>
    <text x="320" y="335">🤓</text><text x="96" y="236" font-size="34">🍕</text><text x="560" y="230" font-size="34">💣</text>
  </g>
  <g font-size="26" text-anchor="middle" opacity=".9"><text x="120" y="120">✨</text><text x="530" y="110">⭐</text><text x="470" y="180">🦈</text><text x="170" y="190">🌪️</text></g>
</svg>`;

const CAPA_GONGO = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="gf" cx="50%" cy="10%" r="95%"><stop offset="0" stop-color="#5b1d8a"/><stop offset=".5" stop-color="#1a0b30"/><stop offset="1" stop-color="#07030f"/></radialGradient>
    <radialGradient id="gg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff3c2"/><stop offset=".45" stop-color="#ffd166"/><stop offset="1" stop-color="#a35a00"/></radialGradient>
    <radialGradient id="gc" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ff7aa8"/><stop offset="1" stop-color="#7a0a35"/></radialGradient>
    <linearGradient id="gl1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff3d7f" stop-opacity=".45"/><stop offset="1" stop-color="#ff3d7f" stop-opacity="0"/></linearGradient>
    <linearGradient id="gl2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4cc9f0" stop-opacity=".4"/><stop offset="1" stop-color="#4cc9f0" stop-opacity="0"/></linearGradient>
    <filter id="gb"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <rect width="640" height="360" fill="url(#gf)"/>
  <polygon points="90,0 120,0 260,360 0,360" fill="url(#gl1)"/>
  <polygon points="520,0 550,0 640,360 380,360" fill="url(#gl2)"/>
  <g opacity=".85">
    ${Array.from({ length: 34 }, (_, i) => `<circle cx="${10 + i * 19}" cy="${338 + (i % 2) * 8}" r="8" fill="hsl(${(i * 47) % 360} 70% 55%)"/>`).join('')}
  </g>
  <ellipse cx="320" cy="268" rx="250" ry="58" fill="#2d2440" stroke="#ff3d7f" stroke-width="5"/>
  <ellipse cx="320" cy="268" rx="250" ry="58" fill="none" stroke="#ff3d7f" stroke-width="12" opacity=".35" filter="url(#gb)"/>
  <g stroke-linecap="round">
    <line x1="320" y1="268" x2="560" y2="236" stroke="#ff3d7f" stroke-width="14" opacity=".35" filter="url(#gb)"/>
    <line x1="320" y1="268" x2="560" y2="236" stroke="#ffd6e5" stroke-width="5"/>
    <line x1="320" y1="268" x2="150" y2="306" stroke="#ff3d7f" stroke-width="14" opacity=".35" filter="url(#gb)"/>
    <line x1="320" y1="268" x2="150" y2="306" stroke="#ffd6e5" stroke-width="5"/>
  </g>
  <ellipse cx="320" cy="268" rx="26" ry="10" fill="url(#gc)"/>
  <rect x="244" y="46" width="12" height="170" rx="4" fill="#6b3b12"/>
  <rect x="384" y="46" width="12" height="170" rx="4" fill="#6b3b12"/>
  <rect x="236" y="40" width="168" height="14" rx="6" fill="#8a4d17"/>
  <line x1="290" y1="54" x2="300" y2="74" stroke="#caa36a" stroke-width="3"/><line x1="350" y1="54" x2="340" y2="74" stroke="#caa36a" stroke-width="3"/>
  <circle cx="320" cy="140" r="70" fill="#ffd166" opacity=".35" filter="url(#gb)"/>
  <circle cx="320" cy="140" r="64" fill="url(#gg)" stroke="#7a3f00" stroke-width="4"/>
  <circle cx="320" cy="140" r="44" fill="none" stroke="#a35a00" stroke-width="3" opacity=".6"/>
  <circle cx="320" cy="140" r="20" fill="#e8a523" stroke="#a35a00" stroke-width="3"/>
  <path d="M244 92 q-26 -20 -10 -44" stroke="#fff3c2" stroke-width="4" fill="none" opacity=".7"/>
  <path d="M396 92 q26 -20 10 -44" stroke="#fff3c2" stroke-width="4" fill="none" opacity=".7"/>
  <g>
    ${[[178, 236, '#4cc9f0', '😎'], [228, 258, '#5be38f', '🐸'], [410, 252, '#ff8c42', '🦊'], [462, 228, '#a78bfa', '🤖'], [372, 290, '#ff3d7f', '🐷'], [268, 294, '#ffd166', '😀']].map(([x, y, c, e]) => `<ellipse cx="${x}" cy="${y + 16}" rx="16" ry="6" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="17" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="3"/><text x="${x}" y="${y + 7}" font-size="19" text-anchor="middle">${e}</text>`).join('')}
    <circle cx="530" cy="196" r="17" fill="#e4e6f2" opacity=".55"/><text x="530" y="203" font-size="19" text-anchor="middle" opacity=".6">👻</text>
    <text x="540" y="176" font-size="15" font-weight="800" fill="#ffd166" font-family="Arial Black, sans-serif">GONG!</text>
  </g>
  <text x="320" y="44" font-size="16" text-anchor="middle" fill="#ffd166" font-family="Arial Black, sans-serif" letter-spacing="4" opacity=".9">6 PROVAS · 50 COMPETIDORES</text>
</svg>`;

const CAPA_DETETIVE = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="dl" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#2a3550"/><stop offset="1" stop-color="#07090f"/></radialGradient>
    <radialGradient id="dz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
    <linearGradient id="dv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9bd3ff" stop-opacity=".35"/><stop offset="1" stop-color="#9bd3ff" stop-opacity=".08"/></linearGradient>
    <filter id="db"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <rect width="640" height="360" fill="url(#dl)"/>
  <rect x="0" y="210" width="640" height="150" fill="#1a1f2c"/>
  <g>
    <rect x="30" y="60" width="170" height="150" fill="#2f2752" stroke="#3a3f4d" stroke-width="8"/><rect x="48" y="96" width="134" height="70" fill="url(#dv)"/><text x="115" y="88" font-size="16" text-anchor="middle" fill="#f5e6c4" font-family="Arial Black,sans-serif">GAMES</text><text x="78" y="145" font-size="30" text-anchor="middle">🎮</text><text x="150" y="145" font-size="30" text-anchor="middle">🕹️</text>
    <rect x="440" y="60" width="170" height="150" fill="#3b2f52" stroke="#3a3f4d" stroke-width="8"/><rect x="458" y="96" width="134" height="70" fill="url(#dv)"/><text x="525" y="88" font-size="16" text-anchor="middle" fill="#f5e6c4" font-family="Arial Black,sans-serif">JOALHERIA</text><text x="490" y="145" font-size="30" text-anchor="middle">💍</text><text x="560" y="145" font-size="30" text-anchor="middle" opacity=".3">💎</text>
    <path d="M540 118 l14 14 -8 10 14 12" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
    <text x="458" y="82" font-size="16">📷</text><circle cx="477" cy="70" r="3.5" fill="#f59e0b"/>
  </g>
  <g fill="#ff5a2a" opacity=".85">
    <ellipse cx="452" cy="232" rx="4" ry="7" transform="rotate(-70 452 232)"/><ellipse cx="420" cy="246" rx="4" ry="7" transform="rotate(-70 420 246)"/><ellipse cx="388" cy="236" rx="4" ry="7" transform="rotate(-70 388 236)"/><ellipse cx="356" cy="250" rx="4" ry="7" transform="rotate(-70 356 250)"/><ellipse cx="324" cy="240" rx="4" ry="7" transform="rotate(-70 324 240)" opacity=".6"/><ellipse cx="292" cy="254" rx="4" ry="7" transform="rotate(-70 292 254)" opacity=".4"/>
  </g>
  <g font-family="Arial Black,sans-serif" text-anchor="middle">
    ${[[150, 262, '#e98bd6', '🦊', 'ANA'], [228, 286, '#7fd0a6', '🐸', 'BETO'], [500, 286, '#e98bd6', '🦊', 'ANA'], [590, 258, '#8fb4ff', '🐼', 'CAIO']].map(([x, y, c, e, n]) => `<ellipse cx="${x}" cy="${y + 18}" rx="18" ry="6" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="19" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="3"/><text x="${x}" y="${y + 8}" font-size="21">${e}</text><text x="${x}" y="${y - 26}" font-size="12" fill="#fff">${n}</text>`).join('')}
    <text x="500" y="244" font-size="20" fill="#fca5a5">?</text><text x="150" y="222" font-size="20" fill="#fca5a5">?</text>
  </g>
  <circle cx="300" cy="150" r="88" fill="url(#dz)"/>
  <circle cx="300" cy="150" r="62" fill="none" stroke="#f5c542" stroke-width="12"/>
  <circle cx="300" cy="150" r="62" fill="#ffffff" opacity=".07"/>
  <line x1="344" y1="194" x2="398" y2="250" stroke="#7a4a1a" stroke-width="18" stroke-linecap="round"/>
  <text x="300" y="168" font-size="46" text-anchor="middle">🕵️</text>
  <text x="320" y="336" font-size="30" text-anchor="middle" fill="#f5e6c4" font-family="Courier New,monospace" font-weight="bold" letter-spacing="8">DETETIVE</text>
</svg>`;

const CAPA_EMOJI = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ec" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f8cff"/><stop offset=".55" stop-color="#9fd8ff"/><stop offset="1" stop-color="#e9f7ff"/></linearGradient>
    <linearGradient id="et" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b3123f"/><stop offset=".5" stop-color="#e0245e"/><stop offset="1" stop-color="#b3123f"/></linearGradient>
    <radialGradient id="eb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c2" stop-opacity=".9"/><stop offset="1" stop-color="#ffc53d" stop-opacity="0"/></radialGradient>
    <linearGradient id="ez" x1="0" x2="1"><stop offset="0" stop-color="#ff5a5a"/><stop offset=".25" stop-color="#ffc53d"/><stop offset=".5" stop-color="#4ade80"/><stop offset=".75" stop-color="#4dabf7"/><stop offset="1" stop-color="#c084fc"/></linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#ec)"/>
  <rect y="190" width="640" height="170" fill="#62bd55"/>
  <polygon points="0,214 640,214 640,300 0,300" fill="#f4e8cf"/>
  <polygon points="0,232 640,232 640,282 0,282" fill="url(#et)"/>
  <rect y="228" width="640" height="5" fill="#ffc53d"/><rect y="281" width="640" height="5" fill="#ffc53d"/>
  <g fill="#ffffff" opacity=".14"><polygon points="40,240 70,257 40,274 52,274 82,257 52,240"/><polygon points="200,240 230,257 200,274 212,274 242,257 212,240"/><polygon points="360,240 390,257 360,274 372,274 402,257 372,240"/><polygon points="520,240 550,257 520,274 532,274 562,257 532,240"/></g>
  <g fill="#8e9aab"><rect x="20" y="176" width="150" height="46" rx="6"/><rect x="470" y="176" width="150" height="46" rx="6"/></g>
  <g fill="#ff5a5a"><rect x="20" y="172" width="150" height="9" rx="4"/></g><g fill="#4dabf7"><rect x="470" y="172" width="150" height="9" rx="4"/></g>
  <g stroke="#ff2a3a" stroke-width="3" opacity=".9"><line x1="470" y1="190" x2="620" y2="190"/><line x1="470" y1="202" x2="620" y2="202"/><line x1="470" y1="214" x2="620" y2="214"/></g>
  <ellipse cx="320" cy="250" rx="70" ry="22" fill="url(#eb)"/>
  <g font-size="44" text-anchor="middle">
    <text x="70" y="262">🍌</text><text x="160" y="268">🦖</text><text x="480" y="266">🐉</text><text x="575" y="262">🍕</text>
  </g>
  <text x="320" y="268" font-size="70" text-anchor="middle">💎</text>
  <text x="92" y="214" font-size="30" text-anchor="middle">🌈</text><text x="548" y="214" font-size="30" text-anchor="middle">🗿</text>
  <text x="250" y="222" font-size="40" text-anchor="middle">😎</text>
  <text x="285" y="205" font-size="26" text-anchor="middle">🫳</text>
  <text x="400" y="222" font-size="40" text-anchor="middle">🤠</text>
  <text x="372" y="205" font-size="26" text-anchor="middle">🖐️</text>
  <g font-family="Arial Black,Impact,sans-serif" font-weight="900" text-anchor="middle" transform="rotate(-3 320 130)">
    <text x="320" y="140" font-size="54" fill="#8a2c0d">ROUBE UM EMOJI</text>
    <text x="320" y="135" font-size="54" fill="#e8590c">ROUBE UM EMOJI</text>
    <text x="320" y="131" font-size="54" fill="#fff3c2">ROUBE UM EMOJI</text>
  </g>
  <rect x="215" y="150" width="210" height="24" rx="12" fill="url(#ez)"/>
  <text x="320" y="167" font-size="16" text-anchor="middle" fill="#1b1b2f" font-family="Arial,sans-serif" font-weight="bold">COLECIONE · LUCRE · ROUBE</text>
</svg>`;

const CAPA_NEVE = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="nc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#040a1a"/><stop offset=".6" stop-color="#14284a"/><stop offset="1" stop-color="#2b4a74"/></linearGradient>
    <radialGradient id="nf" cx="50%" cy="72%" r="42%"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset=".45" stop-color="#ff7a1a" stop-opacity=".25"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
    <linearGradient id="nn" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8f3ff"/><stop offset="1" stop-color="#9fb8d6"/></linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#nc)"/>
  <g fill="#fff"><circle cx="60" cy="40" r="1.4"/><circle cx="140" cy="80" r="1"/><circle cx="210" cy="30" r="1.6"/><circle cx="420" cy="50" r="1.2"/><circle cx="500" cy="25" r="1.5"/><circle cx="580" cy="90" r="1"/><circle cx="350" cy="20" r="1"/><circle cx="270" cy="95" r="1.2"/></g>
  <circle cx="540" cy="70" r="26" fill="#e8f1ff"/><circle cx="530" cy="62" r="24" fill="#14284a" opacity=".25"/>
  <path d="M0 230 L90 150 L170 215 L260 140 L360 220 L450 135 L560 210 L640 165 L640 360 L0 360Z" fill="#1c3458"/>
  <path d="M0 270 Q160 225 320 255 T640 240 L640 360 L0 360Z" fill="url(#nn)"/>
  <rect width="640" height="360" fill="url(#nf)"/>
  <g fill="#10263f"><path d="M40 265 L70 175 L100 265Z"/><path d="M80 270 L118 160 L156 270Z"/><path d="M520 262 L556 165 L592 262Z"/><path d="M570 268 L600 190 L630 268Z"/></g>
  <g fill="#e8f3ff"><path d="M60 205 L70 175 L80 205Z"/><path d="M106 195 L118 160 L130 195Z"/><path d="M545 198 L556 165 L567 198Z"/></g>
  <g fill="#6a4426"><rect x="286" y="268" width="68" height="9" rx="4" transform="rotate(14 320 272)"/><rect x="286" y="268" width="68" height="9" rx="4" transform="rotate(-14 320 272)"/></g>
  <path d="M320 205 C300 235 296 255 320 268 C344 255 340 235 320 205Z" fill="#ff7a1a"/>
  <path d="M320 228 C309 245 309 258 320 265 C331 258 331 245 320 228Z" fill="#ffd75a"/>
  <g fill="#8b9099"><circle cx="292" cy="276" r="6"/><circle cx="348" cy="276" r="6"/><circle cx="305" cy="281" r="5"/><circle cx="335" cy="281" r="5"/></g>
  <g transform="translate(232 238)"><rect x="-10" y="-4" width="20" height="26" rx="5" fill="#2f6fd6"/><circle cx="0" cy="-12" r="9" fill="#f1c7a0"/><path d="M-9 -15 L0 -30 L9 -15Z" fill="#e2453c"/><rect x="-11" y="-6" width="22" height="5" rx="2" fill="#e2453c"/></g>
  <g fill="#ffd34a"><circle cx="458" cy="246" r="2.6"/><circle cx="468" cy="246" r="2.6"/><circle cx="160" cy="252" r="2.4"/><circle cx="169" cy="252" r="2.4"/></g>
  <g fill="#fff" opacity=".8"><circle cx="100" cy="120" r="2"/><circle cx="190" cy="170" r="1.6"/><circle cx="300" cy="140" r="2.2"/><circle cx="380" cy="110" r="1.8"/><circle cx="470" cy="160" r="2"/><circle cx="600" cy="130" r="1.6"/><circle cx="240" cy="60" r="1.8"/><circle cx="430" cy="200" r="1.4"/></g>
  <text x="320" y="88" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-size="58" fill="#24476e">SETE NOITES</text>
  <text x="320" y="84" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-size="58" fill="#f3fbff">SETE NOITES</text>
  <text x="320" y="124" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-size="34" fill="#ff9a3c" letter-spacing="6">NA NEVE</text>
</svg>`;

const CAPA_MADANG = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="mc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset=".6" stop-color="#1b1440"/><stop offset="1" stop-color="#2a1630"/></linearGradient>
    <radialGradient id="mp" cx="50%" cy="85%" r="60%"><stop offset="0" stop-color="#e3c08a"/><stop offset="1" stop-color="#a8804c"/></radialGradient>
    <linearGradient id="mt" x1="0" x2="1"><stop offset="0" stop-color="#60a5fa"/><stop offset=".45" stop-color="#f472b6"/><stop offset=".8" stop-color="#fbbf24"/><stop offset="1" stop-color="#fff"/></linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#mc)"/>
  <path d="M0 40 Q80 70 160 48 T320 50 T480 46 T640 44" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none"/>
  <g><ellipse cx="60" cy="72" rx="12" ry="16" fill="#ff4d4d"/><ellipse cx="160" cy="66" rx="12" ry="16" fill="#ffb02e"/><ellipse cx="250" cy="70" rx="12" ry="16" fill="#3b82f6"/><ellipse cx="390" cy="70" rx="12" ry="16" fill="#22c55e"/><ellipse cx="480" cy="66" rx="12" ry="16" fill="#f472b6"/><ellipse cx="580" cy="68" rx="12" ry="16" fill="#ff4d4d"/></g>
  <path d="M40 150 Q320 95 600 150 L620 165 L20 165Z" fill="#2b2b38"/>
  <path d="M60 165 L580 165 L560 205 L80 205Z" fill="#7a2e1b"/>
  <g fill="#f5b301"><rect x="90" y="205" width="10" height="45"/><rect x="540" y="205" width="10" height="45"/></g>
  <ellipse cx="320" cy="330" rx="420" ry="120" fill="url(#mp)"/>
  <path d="M0 290 Q320 255 640 290" stroke="#c8a26b" stroke-width="9" fill="none"/>
  <path d="M0 290 Q320 255 640 290" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="8 8" fill="none"/>
  <path d="M312 262 L328 262 L334 238 L306 238Z" fill="#e11d48"/>
  <g transform="translate(130 300)"><circle r="22" fill="#3b82f6"/><text y="9" font-size="26" text-anchor="middle">😀</text></g>
  <g transform="translate(205 286)"><circle r="20" fill="#60a5fa"/><text y="8" font-size="23" text-anchor="middle">🐯</text></g>
  <g transform="translate(445 286)"><circle r="20" fill="#f87171"/><text y="8" font-size="23" text-anchor="middle">🐼</text></g>
  <g transform="translate(515 300)"><circle r="22" fill="#ef4444"/><text y="9" font-size="26" text-anchor="middle">🦊</text></g>
  <g transform="translate(560 226) rotate(-20)"><circle r="6" fill="#e8e2d0"/><path d="M0 -2 Q-8 -14 -6 -26 M0 -2 Q-2 -16 0 -28 M0 -2 Q4 -15 6 -26" stroke="#e11d48" stroke-width="3" fill="none"/></g>
  <g transform="translate(78 224) rotate(15)"><rect x="-14" y="-14" width="28" height="28" fill="#2563eb"/><path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="rgba(0,0,0,.35)" stroke-width="2"/></g>
  <g transform="translate(600 160)"><ellipse rx="22" ry="20" fill="#dbe6f5"/><rect x="-9" y="-30" width="18" height="12" fill="#dbe6f5"/><path d="M-6 -30 L-14 -62 M2 -30 L6 -64 M8 -30 L20 -58" stroke="#7a4a1a" stroke-width="3"/></g>
  <text x="320" y="128" text-anchor="middle" font-family="Black Han Sans,Impact,Arial Black,sans-serif" font-size="26" fill="#f5b301" letter-spacing="10">마 당</text>
  <text x="320" y="188" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-size="66" fill="#3a1a10">MADANG!</text>
  <text x="320" y="182" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-size="66" fill="url(#mt)">MADANG!</text>
  <text x="320" y="222" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="16" fill="#fff8ec" letter-spacing="3">FESTIVAL DOS JOGOS COREANOS</text>
</svg>`;

const CAPA_ROLETA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="rf" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#5a1530"/><stop offset=".55" stop-color="#1a0b24"/><stop offset="1" stop-color="#0b0710"/></radialGradient>
    <radialGradient id="ra" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff2d55" stop-opacity=".55"/><stop offset="1" stop-color="#ff2d55" stop-opacity="0"/></radialGradient>
    <filter id="rb"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <rect width="640" height="360" fill="url(#rf)"/>
  <g transform="translate(150 190)">
    ${Array.from({ length: 12 }, (_, i) => { const a0 = i / 12 * Math.PI * 2 - 0.3, a1 = a0 + Math.PI * 2 / 12, R = 120, x0 = Math.cos(a0) * R, y0 = Math.sin(a0) * R, x1 = Math.cos(a1) * R, y1 = Math.sin(a1) * R; return `<path d="M0 0 L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${i % 2 ? '#2a1640' : '#3a1d55'}" stroke="#ffd16655" stroke-width="2"/>`; }).join('')}
    ${['😅', '👹', '👵', '🐔', '🧙', '🐉', '🟢', '🤡', '💀', '📐', '🦈', '🤖'].map((e, i) => { const a = (i + 0.5) / 12 * Math.PI * 2 - 0.3; return `<text x="${(Math.cos(a) * 84).toFixed(1)}" y="${(Math.sin(a) * 84 + 9).toFixed(1)}" font-size="24" text-anchor="middle">${e}</text>`; }).join('')}
    <circle r="120" fill="none" stroke="#ffd166" stroke-width="8"/><circle r="24" fill="#ffd166"/><text y="9" font-size="24" text-anchor="middle">🎡</text>
    <path d="M-14 -150 L14 -150 L0 -122 Z" fill="#ff4d5e"/>
  </g>
  <circle cx="470" cy="160" r="130" fill="url(#ra)"/>
  <g stroke="#7f1d1d" stroke-width="13" stroke-linecap="round"><line x1="450" y1="160" x2="388" y2="120"/><line x1="490" y1="160" x2="552" y2="120"/><line x1="450" y1="180" x2="380" y2="210"/><line x1="490" y1="180" x2="560" y2="210"/></g>
  <text x="470" y="200" font-size="110" text-anchor="middle">👹</text>
  <g stroke="#fff" stroke-linecap="round" opacity=".9"><line x1="300" y1="40" x2="620" y2="300" stroke-width="5"/><line x1="610" y1="30" x2="330" y2="330" stroke-width="3"/></g>
  <g stroke="#ff2d55" stroke-width="12" opacity=".35" filter="url(#rb)"><line x1="300" y1="40" x2="620" y2="300"/><line x1="610" y1="30" x2="330" y2="330"/></g>
  <g font-size="26"><text x="360" y="300">🩴</text><text x="560" y="90">🩴</text><text x="300" y="110">🔥</text><text x="590" y="250">🐥</text></g>
  <text x="320" y="345" font-size="26" text-anchor="middle" fill="#ffd166" font-family="Arial Black,sans-serif" letter-spacing="3">ROLETA DE CHEFÕES</text>
</svg>`;

const CAPA_FEIRA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="fx" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#6b6f76"/><rect width="20" height="20" fill="#62666d"/><rect x="20" y="20" width="20" height="20" fill="#62666d"/></pattern>
  </defs>
  <rect width="640" height="360" fill="url(#fx)"/>
  <path d="M-20 90 H200 V250 H420 V120 H660" fill="none" stroke="#8f7a55" stroke-width="62" stroke-linejoin="round"/>
  <path d="M-20 90 H200 V250 H420 V120 H660" fill="none" stroke="#d9c7a0" stroke-width="52" stroke-linejoin="round"/>
  <g font-family="Segoe UI Emoji,Apple Color Emoji,Noto Color Emoji,sans-serif" text-anchor="middle">
    <text x="40" y="104" font-size="30">🐜</text><text x="90" y="100" font-size="30">🐜</text><text x="150" y="104" font-size="34">🪳</text>
    <text x="200" y="170" font-size="36">🐀</text><text x="300" y="262" font-size="30">🐌</text><text x="380" y="150" font-size="32">🐦</text><text x="470" y="70" font-size="26">🪰</text>
    <text x="540" y="100" font-size="44">🐦</text><text x="540" y="62" font-size="24">👑</text>
  </g>
  <g>
    <rect x="98" y="150" width="64" height="40" rx="8" fill="#5b3a1c"/><rect x="94" y="128" width="72" height="24" rx="9" fill="#f59e0b"/>
    <rect x="296" y="150" width="64" height="40" rx="8" fill="#5b3a1c"/><rect x="292" y="128" width="72" height="24" rx="9" fill="#ef4444"/>
    <rect x="478" y="176" width="64" height="40" rx="8" fill="#5b3a1c"/><rect x="474" y="154" width="72" height="24" rx="9" fill="#38bdf8"/>
    <g fill="rgba(255,255,255,.55)"><rect x="98" y="128" width="9" height="24"/><rect x="116" y="128" width="9" height="24"/><rect x="134" y="128" width="9" height="24"/><rect x="152" y="128" width="9" height="24"/>
    <rect x="296" y="128" width="9" height="24"/><rect x="314" y="128" width="9" height="24"/><rect x="332" y="128" width="9" height="24"/><rect x="350" y="128" width="9" height="24"/>
    <rect x="478" y="154" width="9" height="24"/><rect x="496" y="154" width="9" height="24"/><rect x="514" y="154" width="9" height="24"/><rect x="532" y="154" width="9" height="24"/></g>
    <g font-family="Segoe UI Emoji,Apple Color Emoji,Noto Color Emoji,sans-serif" text-anchor="middle" font-size="30"><text x="130" y="186">🥟</text><text x="328" y="186">🎆</text><text x="510" y="212">🎯</text></g>
    <circle cx="328" cy="170" r="110" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-dasharray="8 8"/>
  </g>
  <rect x="0" y="282" width="640" height="78" fill="rgba(29,20,12,.82)"/>
  <rect x="0" y="282" width="640" height="12" fill="#ef4444"/>
  <g fill="#fff7e8"><rect x="40" y="282" width="40" height="12"/><rect x="120" y="282" width="40" height="12"/><rect x="200" y="282" width="40" height="12"/><rect x="280" y="282" width="40" height="12"/><rect x="360" y="282" width="40" height="12"/><rect x="440" y="282" width="40" height="12"/><rect x="520" y="282" width="40" height="12"/><rect x="600" y="282" width="40" height="12"/></g>
  <text x="320" y="340" font-size="38" text-anchor="middle" fill="#ffcc4d" stroke="#8a3b0d" stroke-width="2" font-family="Arial Black,sans-serif" letter-spacing="2">DEFESA DA FEIRA</text>
</svg>`;

const CAPA_BAIA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2b1a6b"/><stop offset=".45" stop-color="#ff5c8a"/><stop offset=".7" stop-color="#ffb06b"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient>
    <linearGradient id="bm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a7fa8"/><stop offset="1" stop-color="#103a5c"/></linearGradient>
    <linearGradient id="bt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff2c4"/><stop offset=".45" stop-color="#ff9f45"/><stop offset=".75" stop-color="#ff4fa3"/><stop offset="1" stop-color="#7b5cff"/></linearGradient>
    <radialGradient id="bs" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6d0"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="#ff5c8a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#bc)"/>
  <circle cx="470" cy="215" r="90" fill="url(#bs)"/>
  <g fill="#3a1f5c"><rect x="20" y="120" width="46" height="140"/><rect x="72" y="80" width="40" height="180"/><rect x="118" y="140" width="52" height="120"/><rect x="176" y="100" width="34" height="160"/><rect x="214" y="150" width="44" height="110"/><rect x="262" y="130" width="30" height="130"/></g>
  <g fill="#ffd28a" opacity=".85"><rect x="28" y="130" width="6" height="6"/><rect x="44" y="150" width="6" height="6"/><rect x="80" y="96" width="6" height="6"/><rect x="96" y="120" width="6" height="6"/><rect x="128" y="160" width="6" height="6"/><rect x="150" y="180" width="6" height="6"/><rect x="184" y="120" width="6" height="6"/><rect x="224" y="170" width="6" height="6"/><rect x="270" y="150" width="6" height="6"/></g>
  <rect x="62" y="140" width="80" height="14" rx="3" fill="#ff3fa4" opacity=".9"/><rect x="180" y="170" width="70" height="12" rx="3" fill="#2ee6ff" opacity=".9"/>
  <rect y="255" width="640" height="105" fill="url(#bm)"/>
  <path d="M0 255 L330 255 L300 360 L0 360Z" fill="#f3d9a4"/>
  <path d="M0 258 L320 258" stroke="#fff" stroke-width="3" opacity=".6"/>
  <g transform="translate(560 190)"><circle r="56" fill="none" stroke="#fff" stroke-width="3"/><g stroke="#fff" stroke-width="1.5" opacity=".7"><line x1="-56" y1="0" x2="56" y2="0"/><line x1="0" y1="-56" x2="0" y2="56"/><line x1="-40" y1="-40" x2="40" y2="40"/><line x1="40" y1="-40" x2="-40" y2="40"/></g><g fill="#ffe14d"><circle cx="56" cy="0" r="4"/><circle cx="-56" cy="0" r="4"/><circle cx="0" cy="56" r="4"/><circle cx="0" cy="-56" r="4"/></g><g fill="#2ee6ff"><circle cx="40" cy="40" r="4"/><circle cx="-40" cy="-40" r="4"/></g><g fill="#ff3fa4"><circle cx="40" cy="-40" r="4"/><circle cx="-40" cy="40" r="4"/></g><path d="M-10 0 L-30 70 M10 0 L30 70" stroke="#fff" stroke-width="4"/></g>
  <rect x="480" y="258" width="160" height="8" fill="#9b7653"/>
  <g stroke="#3a2410" stroke-width="7" fill="none"><path d="M355 330 Q350 260 372 200"/><path d="M420 335 Q428 270 412 215"/></g>
  <g fill="#1f6b3a"><path d="M372 200 l-44 6 l40 -16z M372 200 l40 -4 l-36 -12z M372 200 l-24 30 l20 -32z M372 200 l30 28 l-26 -30z M372 200 l2 -40 l6 38z"/><path d="M412 215 l-40 8 l36 -18z M412 215 l42 -2 l-38 -14z M412 215 l-20 28 l16 -30z M412 215 l28 24 l-24 -28z"/></g>
  <g transform="translate(150 300)"><rect x="-58" y="-16" width="116" height="26" rx="8" fill="#ff4fa3"/><path d="M-30 -16 L-16 -36 L26 -36 L40 -16Z" fill="#1a2438"/><circle cx="-34" cy="12" r="11" fill="#16161c"/><circle cx="34" cy="12" r="11" fill="#16161c"/><rect x="50" y="-10" width="8" height="5" fill="#fff"/></g>
  <text x="250" y="152" text-anchor="middle" font-family="Impact,Anton,Arial Black,sans-serif" font-size="70" fill="#2a0b3d">BAÍA NEON</text>
  <text x="250" y="146" text-anchor="middle" font-family="Impact,Anton,Arial Black,sans-serif" font-size="70" fill="url(#bt)">BAÍA NEON</text>
</svg>`;

const CAPA_GOL = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <rect width="640" height="360" fill="#0d1f14"/>
  <g><rect x="0" y="40" width="64" height="250" fill="#33974c"/><rect x="64" y="40" width="64" height="250" fill="#2a8640"/><rect x="128" y="40" width="64" height="250" fill="#33974c"/><rect x="192" y="40" width="64" height="250" fill="#2a8640"/><rect x="256" y="40" width="64" height="250" fill="#33974c"/><rect x="320" y="40" width="64" height="250" fill="#2a8640"/><rect x="384" y="40" width="64" height="250" fill="#33974c"/><rect x="448" y="40" width="64" height="250" fill="#2a8640"/><rect x="512" y="40" width="64" height="250" fill="#33974c"/><rect x="576" y="40" width="64" height="250" fill="#2a8640"/></g>
  <g stroke="#fff" stroke-opacity=".85" stroke-width="3" fill="none">
    <rect x="10" y="40" width="620" height="250"/><line x1="320" y1="40" x2="320" y2="290"/><circle cx="320" cy="165" r="44"/>
    <rect x="530" y="95" width="100" height="140"/><rect x="590" y="130" width="40" height="70"/>
  </g>
  <rect x="630" y="135" width="10" height="60" fill="#fff" fill-opacity=".25"/>
  <path d="M630 135 l8 -8 v60 l-8 8" stroke="#fff" stroke-width="4" fill="none"/>
  <g>
    <ellipse cx="452" cy="176" rx="12" ry="7" fill="rgba(0,0,0,.3)"/>
    <ellipse cx="448" cy="168" rx="11" ry="16" fill="#1d4ed8"/><rect x="444" y="152" width="8" height="32" fill="#fff"/><circle cx="450" cy="168" r="8" fill="#c68642"/>
    <ellipse cx="560" cy="200" rx="11" ry="16" fill="#84cc16"/><circle cx="558" cy="200" r="8" fill="#8d5524"/>
    <ellipse cx="360" cy="230" rx="11" ry="16" fill="#f97316"/><rect x="356" y="214" width="8" height="32" fill="#1c1917"/><circle cx="360" cy="230" r="8" fill="#e0ac69"/>
    <ellipse cx="250" cy="120" rx="11" ry="16" fill="#1d4ed8"/><rect x="246" y="104" width="8" height="32" fill="#fff"/><circle cx="250" cy="120" r="8" fill="#5c3a1e"/>
  </g>
  <path d="M470 168 Q 540 120 612 160" stroke="#ffd23f" stroke-width="3" stroke-dasharray="7 6" fill="none"/>
  <circle cx="612" cy="160" r="9" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="612" cy="160" r="3" fill="#111"/>
  <g fill="#fff" opacity=".7"><circle cx="0" cy="8" r="2.5" fill="#facc15"/><circle cx="37" cy="21" r="2.5" fill="#ef4444"/><circle cx="74" cy="8" r="2.5" fill="#3b82f6"/><circle cx="111" cy="21" r="2.5" fill="#fff"/><circle cx="148" cy="8" r="2.5" fill="#22c55e"/><circle cx="185" cy="21" r="2.5" fill="#facc15"/><circle cx="222" cy="8" r="2.5" fill="#ef4444"/><circle cx="259" cy="21" r="2.5" fill="#3b82f6"/><circle cx="296" cy="8" r="2.5" fill="#fff"/><circle cx="333" cy="21" r="2.5" fill="#22c55e"/><circle cx="370" cy="8" r="2.5" fill="#facc15"/><circle cx="407" cy="21" r="2.5" fill="#ef4444"/><circle cx="444" cy="8" r="2.5" fill="#3b82f6"/><circle cx="481" cy="21" r="2.5" fill="#fff"/><circle cx="518" cy="8" r="2.5" fill="#22c55e"/><circle cx="555" cy="21" r="2.5" fill="#facc15"/><circle cx="592" cy="8" r="2.5" fill="#ef4444"/><circle cx="629" cy="21" r="2.5" fill="#3b82f6"/><circle cx="26" cy="8" r="2.5" fill="#fff"/><circle cx="63" cy="21" r="2.5" fill="#22c55e"/><circle cx="100" cy="8" r="2.5" fill="#facc15"/><circle cx="137" cy="21" r="2.5" fill="#ef4444"/><circle cx="174" cy="8" r="2.5" fill="#3b82f6"/><circle cx="211" cy="21" r="2.5" fill="#fff"/><circle cx="248" cy="8" r="2.5" fill="#22c55e"/><circle cx="285" cy="21" r="2.5" fill="#facc15"/><circle cx="322" cy="8" r="2.5" fill="#ef4444"/><circle cx="359" cy="21" r="2.5" fill="#3b82f6"/><circle cx="396" cy="8" r="2.5" fill="#fff"/><circle cx="433" cy="21" r="2.5" fill="#22c55e"/><circle cx="470" cy="8" r="2.5" fill="#facc15"/><circle cx="507" cy="21" r="2.5" fill="#ef4444"/><circle cx="544" cy="8" r="2.5" fill="#3b82f6"/><circle cx="581" cy="21" r="2.5" fill="#fff"/><circle cx="618" cy="8" r="2.5" fill="#22c55e"/><circle cx="15" cy="21" r="2.5" fill="#facc15"/><circle cx="52" cy="8" r="2.5" fill="#ef4444"/><circle cx="89" cy="21" r="2.5" fill="#3b82f6"/><circle cx="126" cy="8" r="2.5" fill="#fff"/><circle cx="163" cy="21" r="2.5" fill="#22c55e"/><circle cx="200" cy="8" r="2.5" fill="#facc15"/><circle cx="237" cy="21" r="2.5" fill="#ef4444"/><circle cx="274" cy="8" r="2.5" fill="#3b82f6"/><circle cx="311" cy="21" r="2.5" fill="#fff"/><circle cx="348" cy="8" r="2.5" fill="#22c55e"/><circle cx="385" cy="21" r="2.5" fill="#facc15"/><circle cx="422" cy="8" r="2.5" fill="#ef4444"/><circle cx="459" cy="21" r="2.5" fill="#3b82f6"/><circle cx="496" cy="8" r="2.5" fill="#fff"/><circle cx="533" cy="21" r="2.5" fill="#22c55e"/><circle cx="570" cy="8" r="2.5" fill="#facc15"/><circle cx="607" cy="21" r="2.5" fill="#ef4444"/><circle cx="4" cy="8" r="2.5" fill="#3b82f6"/><circle cx="41" cy="21" r="2.5" fill="#fff"/><circle cx="78" cy="8" r="2.5" fill="#22c55e"/><circle cx="115" cy="21" r="2.5" fill="#facc15"/><circle cx="152" cy="8" r="2.5" fill="#ef4444"/><circle cx="189" cy="21" r="2.5" fill="#3b82f6"/><circle cx="226" cy="8" r="2.5" fill="#fff"/><circle cx="263" cy="21" r="2.5" fill="#22c55e"/></g>
  <rect x="0" y="292" width="640" height="68" fill="rgba(4,16,9,.85)"/>
  <text x="320" y="342" font-size="46" text-anchor="middle" fill="#fff" font-family="Impact,Arial Black,sans-serif" letter-spacing="3">GOL DE <tspan fill="#ffd23f">PLACA</tspan></text>
</svg>`;

const CAPA_LAB = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="lab-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1626"/><stop offset="1" stop-color="#05080f"/></linearGradient><linearGradient id="lab-ph"><stop offset="0" stop-color="#d01c1c"/><stop offset=".3" stop-color="#f2e21c"/><stop offset=".5" stop-color="#4cc41c"/><stop offset=".75" stop-color="#1c6ad0"/><stop offset="1" stop-color="#6a1480"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#lab-f)"/>
  <g font-family="Arial,sans-serif" font-weight="800" text-anchor="middle">
    <rect x="28" y="34" width="62" height="66" rx="8" fill="#fda4af"/><text x="59" y="58" font-size="12" fill="#1b1b1b">11</text><text x="59" y="88" font-size="28" fill="#1b1b1b">Na</text>
    <rect x="98" y="34" width="62" height="66" rx="8" fill="#93c5fd"/><text x="129" y="58" font-size="12" fill="#1b1b1b">8</text><text x="129" y="88" font-size="28" fill="#1b1b1b">O</text>
    <rect x="28" y="108" width="62" height="66" rx="8" fill="#fde68a"/><text x="59" y="132" font-size="12" fill="#1b1b1b">17</text><text x="59" y="162" font-size="28" fill="#1b1b1b">Cl</text>
    <rect x="98" y="108" width="62" height="66" rx="8" fill="#fcd34d"/><text x="129" y="132" font-size="12" fill="#1b1b1b">79</text><text x="129" y="162" font-size="28" fill="#1b1b1b">Au</text>
    <rect x="28" y="182" width="62" height="66" rx="8" fill="#c4b5fd"/><text x="59" y="206" font-size="12" fill="#1b1b1b">2</text><text x="59" y="236" font-size="28" fill="#1b1b1b">He</text>
    <rect x="98" y="182" width="62" height="66" rx="8" fill="#86efac"/><text x="129" y="206" font-size="12" fill="#1b1b1b">26</text><text x="129" y="236" font-size="28" fill="#1b1b1b">Fe</text>
  </g>
  <g>
    <path d="M300 60 h80 v14 h-8 v70 l72 150 q8 22 -16 22 h-176 q-24 0 -16 -22 l72 -150 v-70 h-8z" fill="#d8f0f0" fill-opacity=".12" stroke="#d8f0f0" stroke-width="5"/>
    <path d="M292 228 h176 l20 42 q8 22 -16 22 h-184 q-24 0 -16 -22z" fill="#38bdf8" fill-opacity=".75"/>
    <circle cx="350" cy="250" r="7" fill="#e0f2fe"/><circle cx="392" cy="214" r="5" fill="#e0f2fe"/><circle cx="410" cy="240" r="9" fill="#e0f2fe"/><circle cx="372" cy="190" r="4" fill="#e0f2fe"/><circle cx="364" cy="160" r="3" fill="#e0f2fe"/>
    <circle cx="384" cy="232" r="10" fill="#fff7c2"/><path d="M384 222 q10 -30 -4 -50 q22 18 10 44z" fill="#fb923c"/>
  </g>
  <g font-family="Arial,sans-serif" font-weight="800" fill="#e8eef8" text-anchor="middle">
    <text x="540" y="120" font-size="21">2 Na + 2 H₂O</text><text x="540" y="150" font-size="21" fill="#5eead4">→ 2 NaOH + H₂↑</text>
    <rect x="484" y="186" width="112" height="16" rx="8" fill="url(#lab-ph)"/>
    <text x="540" y="232" font-size="14" fill="#93a3bd">pH · °C · g/cm³</text>
  </g>
</svg>`;

const CAPA_LADEIRA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="ld-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9e5e"/><stop offset=".55" stop-color="#ffd59a"/><stop offset="1" stop-color="#fbe7c2"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#ld-ceu)"/>
  <circle cx="520" cy="70" r="34" fill="#fff3c4"/>
  <g>
    <polygon points="0,120 120,150 120,360 0,360" fill="#83c5be"/><polygon points="0,112 125,146 120,150 0,120" fill="#b6553a"/>
    <polygon points="120,150 230,175 230,360 120,360" fill="#f4d35e"/><polygon points="118,146 236,172 230,175 120,150" fill="#b6553a"/>
    <polygon points="640,120 520,150 520,360 640,360" fill="#f95738"/><polygon points="640,112 515,146 520,150 640,120" fill="#8f3f2a"/>
    <polygon points="520,150 410,175 410,360 520,360" fill="#cdb4db"/><polygon points="522,146 404,172 410,175 520,150" fill="#8f3f2a"/>
    <g fill="#2e3b55" opacity=".7"><rect x="30" y="170" width="26" height="30"/><rect x="70" y="180" width="26" height="30"/><rect x="150" y="200" width="22" height="26"/><rect x="580" y="170" width="26" height="30"/><rect x="540" y="180" width="26" height="30"/><rect x="450" y="200" width="22" height="26"/></g>
  </g>
  <polygon points="300,190 340,190 600,360 40,360" fill="#5a5248"/>
  <g stroke="#7a7064" stroke-width="2" opacity=".7"><line x1="240" y1="230" x2="400" y2="230"/><line x1="200" y1="260" x2="440" y2="260"/><line x1="150" y1="295" x2="490" y2="295"/><line x1="100" y1="330" x2="540" y2="330"/></g>
  <path d="M0 95 Q320 150 640 95" stroke="#6b4a2c" stroke-width="2" fill="none"/>
  <g><polygon points="11,100.994140625 29,100.994140625 20,120.994140625" fill="#e63946"/><polygon points="49,111.31759765625 67,111.31759765625 58,131.31759765625" fill="#ffd166"/><polygon points="87,120.245 105,120.245 96,140.245" fill="#06d6a0"/><polygon points="125,127.77634765625 143,127.77634765625 134,147.77634765624998" fill="#118ab2"/><polygon points="163,133.91164062500002 181,133.91164062500002 172,153.91164062500002" fill="#f15bb5"/><polygon points="201,138.65087890625 219,138.65087890625 210,158.65087890625" fill="#fb8500"/><polygon points="239,141.99406249999998 257,141.99406249999998 248,161.99406249999998" fill="#e63946"/><polygon points="277,143.94119140625 295,143.94119140625 286,163.94119140625" fill="#ffd166"/><polygon points="315,144.49226562500002 333,144.49226562500002 324,164.49226562500002" fill="#06d6a0"/><polygon points="353,143.64728515625 371,143.64728515625 362,163.64728515625" fill="#118ab2"/><polygon points="391,141.40625 409,141.40625 400,161.40625" fill="#f15bb5"/><polygon points="429,137.76916015625 447,137.76916015625 438,157.76916015625" fill="#fb8500"/><polygon points="467,132.736015625 485,132.736015625 476,152.736015625" fill="#e63946"/><polygon points="505,126.30681640625001 523,126.30681640625001 514,146.30681640625" fill="#ffd166"/><polygon points="543,118.4815625 561,118.4815625 552,138.4815625" fill="#06d6a0"/><polygon points="581,109.26025390625 599,109.26025390625 590,129.26025390625" fill="#118ab2"/></g>
  <g transform="translate(320 300) rotate(-4)">
    <ellipse cx="0" cy="34" rx="92" ry="12" fill="rgba(0,0,0,.25)"/>
    <rect x="-80" y="14" width="160" height="14" rx="4" fill="#b07a44"/>
    <circle cx="-62" cy="32" r="9" fill="#c9ced6" stroke="#6b7280" stroke-width="3"/><circle cx="62" cy="32" r="9" fill="#c9ced6" stroke="#6b7280" stroke-width="3"/>
    <rect x="-30" y="-48" width="44" height="62" rx="10" fill="#06d6a0"/>
    <rect x="10" y="-2" width="70" height="16" rx="6" fill="#2b3f66"/>
    <circle cx="-6" cy="-66" r="20" fill="#c68a5c"/><path d="M-28 -66 a22 22 0 0 1 44 0z" fill="#7ff0cf"/>
    <path d="M-2 -30 Q40 -24 72 4" stroke="#d9c58a" stroke-width="4" fill="none"/>
  </g>
  <g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"><line x1="150" y1="250" x2="90" y2="244"/><line x1="160" y1="280" x2="80" y2="276"/><line x1="170" y1="310" x2="100" y2="308"/></g>
  <text x="24" y="52" font-family="Arial Black,Arial,sans-serif" font-size="34" font-weight="900" fill="#1d1300">LADEIRA</text>
  <text x="24" y="86" font-family="Arial Black,Arial,sans-serif" font-size="34" font-weight="900" fill="#fff" stroke="#1d1300" stroke-width="2">ABAIXO</text>
</svg>`;

const CAPA_ZONA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="zq-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f78a8"/><stop offset=".6" stop-color="#e3a86f"/><stop offset="1" stop-color="#f0c48e"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#zq-ceu)"/>
  <path d="M0 250 Q120 120 250 170 Q330 90 430 150 Q540 100 640 190 L640 360 L0 360z" fill="#7a6a5a"/>
  <g>
    <rect x="40" y="200" width="40" height="36" fill="#c9724f"/><rect x="82" y="188" width="34" height="48" fill="#e0b860"/><rect x="118" y="176" width="44" height="60" fill="#b85c3c"/><rect x="164" y="166" width="38" height="70" fill="#8ab0c4"/>
    <rect x="204" y="150" width="46" height="86" fill="#c98a5a"/><rect x="252" y="128" width="40" height="108" fill="#d6c08a"/><rect x="294" y="112" width="48" height="124" fill="#b0503a"/><rect x="344" y="124" width="36" height="112" fill="#e3a06a"/>
    <rect x="382" y="138" width="44" height="98" fill="#9cb87a"/><rect x="428" y="122" width="40" height="114" fill="#c97a4f"/><rect x="470" y="140" width="46" height="96" fill="#d8b06a"/><rect x="518" y="160" width="40" height="76" fill="#b6604a"/><rect x="560" y="178" width="44" height="58" fill="#8aa4b8"/>
    <g fill="#2a3446" opacity=".75"><rect x="52" y="210" width="10" height="10"/><rect x="128" y="190" width="10" height="10"/><rect x="144" y="210" width="10" height="10"/><rect x="214" y="166" width="10" height="10"/><rect x="232" y="196" width="10" height="10"/><rect x="262" y="142" width="10" height="10"/><rect x="304" y="128" width="10" height="10"/><rect x="322" y="160" width="10" height="10"/><rect x="392" y="152" width="10" height="10"/><rect x="438" y="136" width="10" height="10"/><rect x="480" y="156" width="10" height="10"/><rect x="528" y="176" width="10" height="10"/></g>
    <g fill="#5c6b7a"><rect x="300" y="100" width="22" height="14"/><rect x="434" y="110" width="22" height="14"/><rect x="210" y="138" width="22" height="14"/></g>
  </g>
  <rect x="0" y="236" width="640" height="40" fill="#34373d"/><g fill="#f3f3f3"><rect x="20" y="254" width="40" height="4"/><rect x="110" y="254" width="40" height="4"/><rect x="200" y="254" width="40" height="4"/><rect x="290" y="254" width="40" height="4"/><rect x="380" y="254" width="40" height="4"/><rect x="470" y="254" width="40" height="4"/><rect x="560" y="254" width="40" height="4"/></g>
  <rect x="0" y="276" width="640" height="84" fill="#6d5a45"/>
  <g transform="translate(470 58)"><ellipse cx="0" cy="0" rx="38" ry="12" fill="#1d2430"/><rect x="30" y="-4" width="56" height="7" fill="#1d2430"/><line x1="-60" y1="-16" x2="60" y2="-16" stroke="#1d2430" stroke-width="3"/><rect x="-2" y="-16" width="4" height="6" fill="#1d2430"/><line x1="-18" y1="12" x2="18" y2="12" stroke="#1d2430" stroke-width="3"/></g>
  <g transform="translate(80 236)"><rect x="0" y="-30" width="112" height="30" rx="4" fill="#3c4a3a"/><rect x="18" y="-50" width="64" height="22" rx="3" fill="#4a5a48"/><rect x="26" y="-46" width="20" height="10" fill="#9fb4c6"/><circle cx="22" cy="2" r="11" fill="#141414"/><circle cx="90" cy="2" r="11" fill="#141414"/></g>
  <g stroke="#ffd27a" stroke-width="2" opacity=".85"><line x1="640" y1="200" x2="560" y2="214"/><line x1="620" y1="170" x2="520" y2="190"/></g>
  <g transform="translate(330 360)"><path d="M-170 0 L-40 -96 L10 -96 L60 -60 L230 -60 L230 -40 L70 -40 L40 0z" fill="#16181c"/><rect x="40" y="-92" width="60" height="18" rx="3" fill="#20242a"/><path d="M-12 -110 L4 -110 L8 -96 L-14 -96z" fill="#16181c"/></g>
  <g stroke="#fff" stroke-width="2" opacity=".9"><line x1="320" y1="172" x2="320" y2="182"/><line x1="320" y1="192" x2="320" y2="202"/><line x1="305" y1="187" x2="315" y2="187"/><line x1="325" y1="187" x2="335" y2="187"/></g>
  <text x="24" y="54" font-family="Arial Black,Arial,sans-serif" font-size="40" font-weight="900" fill="#fff" stroke="#111" stroke-width="2">ZONA</text>
  <text x="24" y="98" font-family="Arial Black,Arial,sans-serif" font-size="40" font-weight="900" fill="#ffb703" stroke="#111" stroke-width="2">QUENTE</text>
</svg>`;

const CAPA_LABIRINTO = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="lm-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa8ff"/><stop offset=".65" stop-color="#c9d8ff"/><stop offset="1" stop-color="#2a1d5c"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#lm-ceu)"/>
  <g transform="translate(40 300) skewX(-28)">
    <rect x="0" y="-40" width="150" height="40" fill="#8fb9ff"/><g fill="#5a7fd6"><rect x="0" y="-44" width="150" height="6"/><rect x="30" y="-44" width="6" height="30"/><rect x="70" y="-24" width="50" height="6"/><rect x="110" y="-44" width="6" height="26"/></g>
  </g>
  <g transform="translate(170 245) skewX(-28)">
    <rect x="0" y="-40" width="160" height="40" fill="#b9a2ff"/><g fill="#7e5ce0"><rect x="0" y="-44" width="160" height="6"/><rect x="40" y="-44" width="6" height="26"/><rect x="90" y="-26" width="40" height="6"/><rect x="130" y="-44" width="6" height="30"/></g>
    <rect x="60" y="-30" width="22" height="14" fill="#ff4b1f"/>
  </g>
  <g transform="translate(310 190) skewX(-28)">
    <rect x="0" y="-40" width="170" height="40" fill="#ffb3d1"/><g fill="#d6609a"><rect x="0" y="-44" width="170" height="6"/><rect x="50" y="-44" width="6" height="30"/><rect x="100" y="-24" width="40" height="6"/></g>
    <rect x="120" y="-36" width="22" height="14" fill="#1a1238"/>
  </g>
  <g transform="translate(455 135) skewX(-28)">
    <rect x="0" y="-40" width="150" height="40" fill="#9dffc4"/><g fill="#3ddc84"><rect x="0" y="-44" width="150" height="6"/><rect x="60" y="-44" width="6" height="28"/></g>
  </g>
  <g transform="translate(560 70)"><rect x="-16" y="-34" width="32" height="38" fill="none" stroke="#ffc23d" stroke-width="5"/><rect x="-18" y="-40" width="36" height="7" fill="#ffc23d"/><text x="0" y="-48" text-anchor="middle" font-family="Arial Black,Arial" font-size="13" fill="#fff">TOPO</text></g>
  <g transform="translate(250 175)"><rect x="-8" y="-28" width="16" height="18" fill="#ffd166"/><rect x="-7" y="-40" width="14" height="12" fill="#f1c27d"/><rect x="-5" y="-10" width="4" height="12" fill="#2b3a67"/><rect x="1" y="-10" width="4" height="12" fill="#2b3a67"/></g>
  <g transform="translate(120 248)"><rect x="-8" y="-28" width="16" height="18" fill="#ff6b6b"/><rect x="-7" y="-40" width="14" height="12" fill="#c68642"/><rect x="-5" y="-10" width="4" height="12" fill="#2b3a67"/><rect x="1" y="-10" width="4" height="12" fill="#2b3a67"/></g>
  <g fill="#5ee7ff"><polygon points="395,130 403,118 411,130 403,142"/><polygon points="205,190 211,181 217,190 211,199"/></g>
  <g transform="translate(470 90)"><rect x="-14" y="-14" width="28" height="28" fill="#23263d"/><rect x="-9" y="-4" width="18" height="5" fill="#ff3df2"/></g>
  <text x="24" y="58" font-family="Arial Black,Arial,sans-serif" font-size="40" font-weight="900" fill="#fff" stroke="#1a1238" stroke-width="3">LABIRINTO</text>
  <text x="24" y="104" font-family="Arial Black,Arial,sans-serif" font-size="40" font-weight="900" fill="#ffd166" stroke="#1a1238" stroke-width="3">MALUCO</text>
</svg>`;

const CAPA_CHOCOLATE = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="oc-pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd6e6"/><stop offset="1" stop-color="#f3a3c4"/></linearGradient>
    <linearGradient id="oc-ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4224"/><stop offset="1" stop-color="#3d1d0e"/></linearGradient>
    <radialGradient id="oc-vi" cx="50%" cy="50%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a0018" stop-opacity=".75"/></radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#oc-pa)"/>
  <g stroke="#e889b2" stroke-width="2" opacity=".7">
    <path d="M0 250H640M0 290H640M0 330H640"/>
    <path d="M60 250V290M180 250V290M300 250V290M420 250V290M540 250V290M120 290V330M240 290V330M360 290V330M480 290V330M600 290V330"/>
  </g>
  <rect x="0" y="236" width="640" height="14" fill="#d4588f"/>
  <g transform="translate(455 70) rotate(12)">
    <rect x="0" y="0" width="140" height="190" rx="10" fill="url(#oc-ch)" stroke="#2a1208" stroke-width="4"/>
    <g fill="#8d5230" stroke="#2a1208" stroke-width="2"><rect x="12" y="12" width="52" height="46" rx="6"/><rect x="76" y="12" width="52" height="46" rx="6"/><rect x="12" y="70" width="52" height="46" rx="6"/><rect x="76" y="70" width="52" height="46" rx="6"/><rect x="12" y="128" width="52" height="46" rx="6"/><rect x="76" y="128" width="52" height="46" rx="6"/></g>
    <rect x="-8" y="110" width="156" height="90" fill="#e34487" stroke="#7a0f3d" stroke-width="3"/>
    <text x="70" y="165" text-anchor="middle" font-family="Comic Sans MS,Arial,sans-serif" font-size="30" font-weight="900" fill="#fff">13</text>
  </g>
  <g transform="translate(470 230)" fill="#3d1d0e"><circle cx="0" cy="0" r="5"/><circle cx="-20" cy="18" r="4"/><circle cx="30" cy="40" r="6"/></g>
  <text x="36" y="104" font-family="Comic Sans MS,Arial Black,Arial,sans-serif" font-size="54" font-weight="900" fill="#c2185b" stroke="#fff" stroke-width="5" paint-order="stroke">Odio el</text>
  <text x="36" y="170" font-family="Comic Sans MS,Arial Black,Arial,sans-serif" font-size="58" font-weight="900" fill="#5a2a12" stroke="#fff" stroke-width="5" paint-order="stroke">chocolate</text>
  <text x="40" y="212" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#7a0f3d">mod de Baldi's Basics · por Wantho</text>
  <rect width="640" height="360" fill="url(#oc-vi)"/>
</svg>`;

const CAPA_FUNIL = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="ff-ceu" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#7fb85a"/><stop offset="1" stop-color="#2f5a27"/></radialGradient>
    <radialGradient id="ff-vi" cx="50%" cy="50%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0d1220" stop-opacity=".85"/></radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#ff-ceu)"/>
  <g fill="#5c9a3c" opacity=".6"><rect x="0" y="0" width="200" height="140"/><rect x="430" y="210" width="210" height="150"/></g>
  <path d="M0 250 L640 210" stroke="#8a8f96" stroke-width="22"/>
  <path d="M0 250 L640 210" stroke="#f2c230" stroke-width="2" stroke-dasharray="16 14"/>
  <g transform="translate(70 70)"><rect x="-22" y="-18" width="44" height="36" fill="#b8322b"/><polygon points="-26,-18 0,-34 26,-18" fill="#7a1f1a"/></g>
  <g transform="translate(560 120)"><rect x="-18" y="-14" width="36" height="28" fill="#c45c41"/><polygon points="-22,-14 0,-28 22,-14" fill="#a5462f"/></g>
  <g fill="#fff"><circle cx="150" cy="300" r="5"/><circle cx="168" cy="312" r="5"/></g>
  <g transform="translate(110 200) rotate(-8)"><rect x="-14" y="-8" width="28" height="16" rx="4" fill="#f4f1ea"/><circle cx="-6" cy="-2" r="3" fill="#2b2b2b"/></g>
  <g transform="translate(520 290)"><circle r="7" fill="#5ec8ff"/><circle r="22" fill="none" stroke="#5ec8ff" stroke-width="3" opacity=".6"/><circle r="40" fill="none" stroke="#5ec8ff" stroke-width="2" opacity=".3"/></g>
  <g transform="translate(320 190)">
    <ellipse cx="0" cy="0" rx="110" ry="96" fill="#1d2433" opacity=".22"/>
    <ellipse cx="0" cy="0" rx="92" ry="80" fill="#cfd6e2" opacity=".55"/>
    <ellipse cx="0" cy="0" rx="70" ry="60" fill="#9aa6ba" opacity=".75"/>
    <ellipse cx="0" cy="0" rx="46" ry="40" fill="#6b7891"/>
    <ellipse cx="0" cy="0" rx="22" ry="19" fill="#3a4459"/>
    <g fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round">
      <path d="M-80 -20 A80 70 0 0 1 40 -66"/><path d="M70 30 A75 64 0 0 1 -30 62"/><path d="M-50 10 A50 44 0 0 1 20 -40"/>
    </g>
    <g transform="translate(58 -48) rotate(40)"><rect x="-9" y="-5" width="18" height="10" rx="3" fill="#d9443a"/></g>
    <g transform="translate(-70 34) rotate(-30)"><rect x="-8" y="-5" width="16" height="10" rx="2" fill="#f4f1ea"/></g>
  </g>
  <rect width="640" height="360" fill="url(#ff-vi)"/>
  <text x="28" y="330" font-family="Arial Black,Arial,sans-serif" font-size="46" font-weight="900" fill="#ffd23f" stroke="#1d2433" stroke-width="6" paint-order="stroke">FUNIL FAMINTO</text>
</svg>`;

const CAPA_RAIO = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="rc-ceu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0e1130"/><stop offset=".7" stop-color="#2a3360"/><stop offset="1" stop-color="#3c4a78"/></linearGradient>
    <radialGradient id="rc-luz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#e6f2ff" stop-opacity=".85"/><stop offset="1" stop-color="#8ec9ff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#rc-ceu)"/>
  <g fill="#5b6690" opacity=".55">
    <ellipse cx="120" cy="40" rx="150" ry="46"/><ellipse cx="330" cy="26" rx="170" ry="50"/><ellipse cx="560" cy="44" rx="150" ry="48"/>
  </g>
  <g fill="#8b97c4" opacity=".5"><ellipse cx="500" cy="150" rx="62" ry="22"/><ellipse cx="120" cy="190" rx="54" ry="18"/></g>
  <rect y="300" width="640" height="60" fill="#1f3d2c"/><rect y="300" width="640" height="6" fill="#2f5d3c"/>
  <g fill="#1e5a34"><circle cx="90" cy="276" r="20"/><circle cx="560" cy="282" r="16"/></g>
  <g fill="#4a3020"><rect x="87" y="284" width="6" height="18"/><rect x="557" y="288" width="6" height="14"/></g>
  <g stroke="#a6acb8" stroke-width="3" fill="none"><path d="M470 302 L486 208 L502 302 M476 270 H496 M480 240 H492"/></g>
  <circle cx="486" cy="206" r="4" fill="#ff3b3b"/>
  <rect x="300" y="286" width="24" height="16" fill="#c9ced8"/><rect x="310" y="214" width="4" height="74" fill="#e8ebf2"/>
  <path d="M312 204 L306 216 L318 216 Z" fill="#ffd23f"/>
  <circle cx="312" cy="208" r="44" fill="url(#rc-luz)"/>
  <g stroke-linejoin="miter" stroke-linecap="round" fill="none">
    <path d="M300 0 L282 46 L312 70 L276 116 L306 142 L286 182 L314 208" stroke="#8ec9ff" stroke-width="18" opacity=".25"/>
    <path d="M300 0 L282 46 L312 70 L276 116 L306 142 L286 182 L314 208" stroke="#cfe6ff" stroke-width="7" opacity=".7"/>
    <path d="M300 0 L282 46 L312 70 L276 116 L306 142 L286 182 L314 208" stroke="#fff" stroke-width="3"/>
    <path d="M276 116 L250 132 L238 160" stroke="#cfe6ff" stroke-width="2" opacity=".8"/>
  </g>
  <g fill="#ffe066"><path d="M402 96 l-10 18 h8 l-4 16 l12 -20 h-8 l4 -14z"/><path d="M196 74 l-8 14 h6 l-3 12 l10 -16 h-6 l3 -10z"/><path d="M430 168 l-7 12 h5 l-2 10 l8 -13 h-5 l2 -9z"/></g>
  <g stroke="#151827" stroke-width="4" fill="none" stroke-linecap="round"><path d="M150 120 q8 -8 14 2 q6 -10 14 -2"/><path d="M520 96 q7 -7 12 2 q5 -9 12 -2"/></g>
  <text x="28" y="340" font-family="Arial Black,Arial,sans-serif" font-size="44" font-weight="900" fill="#ffe066" stroke="#11142a" stroke-width="6" paint-order="stroke">RAIO CERTEIRO</text>
</svg>`;

const CAPA_LANTERNA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="la-mar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0a3a63"/><stop offset=".5" stop-color="#041c36"/><stop offset="1" stop-color="#010711"/></linearGradient>
    <radialGradient id="la-luz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff1b8" stop-opacity=".9"/><stop offset="1" stop-color="#fff1b8" stop-opacity="0"/></radialGradient>
    <filter id="la-brilho" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <rect width="640" height="360" fill="url(#la-mar)"/>
  <g fill="#78d2ff" opacity=".08"><path d="M90 0 H130 L260 360 H190 Z"/><path d="M330 0 H360 L470 360 H410 Z"/><path d="M520 0 H545 L640 280 V360 H610 Z"/></g>
  <path d="M0 330 Q160 312 320 328 T640 322 V360 H0 Z" fill="#0b1622"/>
  <g stroke-linecap="round" fill="none">
    <path d="M150 250 H330 V120 H470 V200" stroke="#fff1b8" stroke-width="20" opacity=".18" filter="url(#la-brilho)"/>
    <path d="M150 250 H330 V120 H400" stroke="#fff1b8" stroke-width="4"/>
    <path d="M400 120 H470 V200" stroke="#46f0ff" stroke-width="4"/>
    <path d="M400 120 H470 V200" stroke="#46f0ff" stroke-width="16" opacity=".25" filter="url(#la-brilho)"/>
  </g>
  <g transform="translate(330 250)"><circle r="24" fill="#ffffff14" stroke="#dff6ff55" stroke-width="2"/><rect x="-26" y="-5" width="52" height="10" rx="5" fill="#dff6ff" transform="rotate(-45)"/></g>
  <g transform="translate(330 120)"><circle r="24" fill="#ffffff14" stroke="#dff6ff55" stroke-width="2"/><rect x="-26" y="-5" width="52" height="10" rx="5" fill="#dff6ff" transform="rotate(-45)"/></g>
  <g transform="translate(470 120)"><circle r="24" fill="#ffffff14" stroke="#dff6ff55" stroke-width="2"/><rect x="-26" y="-5" width="52" height="10" rx="5" fill="#dff6ff" transform="rotate(45)"/></g>
  <g transform="translate(400 112)"><path d="M-18 0 A18 18 0 0 1 18 0 Q10 6 0 4 Q-10 6 -18 0 Z" fill="#46f0ff"/><g stroke="#46f0ff" stroke-width="2.5" fill="none" opacity=".8"><path d="M-10 4 q-3 10 1 18"/><path d="M0 5 q3 10 -1 19"/><path d="M10 4 q3 10 -1 18"/></g></g>
  <g transform="translate(470 222)"><circle r="40" fill="url(#la-luz)" opacity=".5"/><ellipse rx="26" ry="19" fill="#46f0ff"/><path d="M20 0 L38 -14 V14 Z" fill="#46f0ff"/><circle cx="-14" cy="-3" r="6" fill="#fff"/><circle cx="-12" cy="-2" r="3" fill="#06131f"/><circle cx="2" cy="-3" r="6" fill="#fff"/><circle cx="4" cy="-2" r="3" fill="#06131f"/><path d="M-10 8 q5 5 10 0" stroke="#06131f" stroke-width="2.5" fill="none"/></g>
  <g transform="translate(560 150)" opacity=".55"><path d="M0 -26 L7 -8 L26 -8 L11 3 L17 22 L0 11 L-17 22 L-11 3 L-26 -8 L-7 -8 Z" fill="#7a5c86"/><path d="M-9 -2 q3 3 6 0 M3 -2 q3 3 6 0" stroke="#06131f" stroke-width="2" fill="none"/></g>
  <g transform="translate(118 250)"><ellipse rx="34" ry="27" fill="#1f6f78"/><path d="M-30 0 L-52 -18 V18 Z" fill="#1f6f78"/><circle cx="6" cy="-10" r="8" fill="#fff"/><circle cx="8" cy="-10" r="4" fill="#06131f"/><path d="M12 8 q8 6 16 -2" stroke="#06131f" stroke-width="3" fill="none"/><path d="M0 -24 Q16 -48 32 0" stroke="#2b8a94" stroke-width="3" fill="none"/><circle cx="32" cy="0" r="22" fill="url(#la-luz)"/><circle cx="32" cy="0" r="7" fill="#fff1b8"/></g>
  <g fill="none" stroke="#9ff4ff" stroke-width="1.5" opacity=".5"><circle cx="210" cy="200" r="5"/><circle cx="220" cy="176" r="3"/><circle cx="560" cy="250" r="4"/><circle cx="420" cy="60" r="3"/></g>
  <text x="28" y="60" font-family="Arial Black,Arial,sans-serif" font-size="40" font-weight="900" fill="#fff1b8" stroke="#03162b" stroke-width="6" paint-order="stroke">LANTERNA DO ABISMO</text>
</svg>`;

const CAPA_LOSTERS = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ceu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b0716"/><stop offset=".55" stop-color="#1c1033"/><stop offset="1" stop-color="#120a1f"/></linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#ceu)"/>
  <g fill="#fff" opacity=".7"><circle cx="40" cy="30" r="1.2"/><circle cx="120" cy="58" r="1"/><circle cx="230" cy="22" r="1.3"/><circle cx="410" cy="40" r="1"/><circle cx="520" cy="18" r="1.2"/><circle cx="600" cy="62" r="1"/><circle cx="70" cy="320" r="1"/><circle cx="580" cy="330" r="1.2"/></g>
  <image x="0" y="66" width="640" height="200" href="data:image/png;base64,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" style="image-rendering:pixelated"/>
  <rect x="0" y="266" width="640" height="94" fill="#120a1f"/>
  <text x="320" y="318" text-anchor="middle" font-family="monospace" font-size="22" fill="#ffe680">RPG · Capítulos 1 e 2 · co-op</text>
</svg>
`;


const CAPA_TUDOPODE = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="tp-ceu" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2a0f4a"/><stop offset=".6" stop-color="#120a26"/><stop offset="1" stop-color="#07131f"/></linearGradient>
    <linearGradient id="tp-logo" x1="0" x2="1"><stop offset="0" stop-color="#ffe066"/><stop offset=".5" stop-color="#ff4fa3"/><stop offset="1" stop-color="#4ff3ff"/></linearGradient>
    <radialGradient id="tp-luz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff4fa3" stop-opacity=".45"/><stop offset="1" stop-color="#ff4fa3" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="640" height="360" fill="url(#tp-ceu)"/>
  <g transform="rotate(-8 320 180)">
    <rect x="-40" y="150" width="760" height="56" fill="#3a3d46"/><rect x="250" y="-40" width="56" height="460" fill="#3a3d46"/>
    <g fill="#f5d76e"><rect x="0" y="176" width="40" height="5"/><rect x="80" y="176" width="40" height="5"/><rect x="160" y="176" width="40" height="5"/><rect x="360" y="176" width="40" height="5"/><rect x="440" y="176" width="40" height="5"/><rect x="520" y="176" width="40" height="5"/><rect x="600" y="176" width="40" height="5"/><rect x="276" y="0" width="5" height="40"/><rect x="276" y="260" width="5" height="40"/></g>
    <rect x="20" y="40" width="190" height="96" rx="6" fill="#cfd6e4"/><rect x="20" y="40" width="190" height="70" rx="6" fill="#2f3a52"/>
    <rect x="340" y="40" width="150" height="96" rx="6" fill="#ede9fe"/><rect x="340" y="40" width="150" height="70" rx="6" fill="#6d28d9"/>
    <rect x="20" y="222" width="190" height="110" rx="6" fill="#f0fdf4"/><rect x="20" y="222" width="190" height="80" rx="6" fill="#166534"/>
    <rect x="340" y="222" width="150" height="110" rx="6" fill="#fce7f3"/><rect x="340" y="222" width="150" height="80" rx="6" fill="#be185d"/>
    <rect x="520" y="40" width="160" height="96" rx="6" fill="#e0e7ff"/><rect x="520" y="40" width="160" height="70" rx="6" fill="#312e81"/>
    <g fill="#ffe9a3"><rect x="34" y="116" width="20" height="12"/><rect x="66" y="116" width="20" height="12"/><rect x="144" y="116" width="20" height="12"/><rect x="354" y="116" width="20" height="12"/><rect x="450" y="116" width="20" height="12"/><rect x="34" y="310" width="20" height="12"/><rect x="354" y="310" width="20" height="12"/></g>
    <rect x="70" y="164" width="44" height="24" rx="7" fill="#ff2d55"/><rect x="96" y="168" width="10" height="16" rx="2" fill="#1e293b"/>
    <rect x="262" y="250" width="24" height="46" rx="7" fill="#111827"/><rect x="264" y="262" width="20" height="5" fill="#3b82f6"/><rect x="264" y="268" width="20" height="5" fill="#ef4444"/>
  </g>
  <circle cx="320" cy="170" r="190" fill="url(#tp-luz)"/>
  <g font-family="Segoe UI Emoji,Apple Color Emoji,Noto Color Emoji,sans-serif" font-size="40">
    <text x="58" y="96">🛸</text><text x="396" y="100">🎮</text><text x="568" y="92">🚀</text><text x="70" y="290">🏦</text><text x="404" y="292">😭</text><text x="548" y="300">🦆</text><text x="200" y="330">🚓</text>
  </g>
  <g transform="rotate(-5 320 175)">
    <text x="320" y="190" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="96" font-weight="900" fill="url(#tp-logo)" stroke="#120a26" stroke-width="10" paint-order="stroke">TUDO PODE</text>
    <text x="320" y="232" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#fff" stroke="#120a26" stroke-width="5" paint-order="stroke">o sandbox aleatório · faça qualquer coisa</text>
  </g>
  <g transform="translate(520 22)"><rect width="104" height="34" rx="17" fill="#7c3aed"/><text x="52" y="23" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="17" fill="#fff">⭐ PRO</text></g>
</svg>
`;

const CAPA_AESCOLHA = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <pattern id="ae-pt" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#1f2a2e" opacity=".06"/></pattern>
  </defs>
  <rect width="640" height="360" fill="#f3ede2"/><rect width="640" height="360" fill="url(#ae-pt)"/>
  <path d="M40 300 C140 300 150 210 250 210 C330 210 330 130 420 130 C500 130 520 70 600 60" fill="none" stroke="#1f2a2e" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" opacity=".35"/>
  <g transform="translate(70 70)">
    <circle cx="60" cy="60" r="60" fill="#e8dfd0"/>
    <path d="M14 122 C16 104 36 94 52 93 Q60 99 68 93 C84 94 104 104 106 122Z" fill="#2f5d62"/>
    <path d="M53 74 L52 96 Q60 101 68 96 L67 74Z" fill="#b97f58"/>
    <path d="M36.5 55 C36.5 30 45 25 60 25 C75 25 83.5 30 83.5 55 C83.5 70 74 79 60 84 C46 79 36.5 70 36.5 55Z" fill="#cd9168"/>
    <path d="M34 54 C31 16 89 16 86 54 C84 40 76 34 60 33 C44 34 36 40 34 54Z" fill="#3b2517"/>
    <circle cx="50.5" cy="57" r="2.6" fill="#2a1d16"/><circle cx="69.5" cy="57" r="2.6" fill="#2a1d16"/>
    <path d="M53 75 Q60 80 67 75" fill="none" stroke="#7a3f30" stroke-width="2" stroke-linecap="round"/>
    <path d="M59 62 Q57 68 59 69 Q61 70 62 68" fill="none" stroke="#9a6a4a" stroke-width="1.5" stroke-linecap="round"/>
  </g>
  <g font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="17">
    <g transform="translate(222 56) rotate(-3)"><rect width="168" height="44" rx="22" fill="#fffaf1" stroke="#1f2a2e" stroke-width="2.5"/><text x="84" y="28" text-anchor="middle" fill="#1f2a2e">Estudar medicina</text></g>
    <g transform="translate(410 96) rotate(3)"><rect width="176" height="44" rx="22" fill="#2a9d8f"/><text x="88" y="28" text-anchor="middle" fill="#fff">Entrar para o BOPE</text></g>
    <g transform="translate(236 128) rotate(2)"><rect width="150" height="44" rx="22" fill="#e4572e"/><text x="75" y="28" text-anchor="middle" fill="#fff">Fugir da polícia</text></g>
    <g transform="translate(424 166) rotate(-4)"><rect width="148" height="44" rx="22" fill="#fffaf1" stroke="#1f2a2e" stroke-width="2.5"/><text x="74" y="28" text-anchor="middle" fill="#1f2a2e">Casar ou fugir?</text></g>
  </g>
  <text x="320" y="292" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="78" font-weight="700" fill="#1f2a2e">A <tspan fill="#e4572e" font-style="italic">Escolha</tspan></text>
  <text x="320" y="326" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="18" font-weight="700" fill="#6e675b">uma vida, mais de 8 mil finais</text>
</svg>
`;

// Versão da plataforma. Ao publicar qualquer mudança, aumente aqui E em versao.json
// (o site compara as duas e recarrega sozinho quem estiver com arquivo velho em cache).
const CAPA_HOSPITAL = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="hvp-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e9f8c"/><stop offset="1" stop-color="#0a5e70"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#hvp-c)"/>
  <rect x="140" y="90" width="360" height="230" rx="8" fill="#f4f8fb"/>
  <rect x="140" y="70" width="360" height="34" rx="6" fill="#10283d"/>
  <text x="320" y="93" font-family="Arial,sans-serif" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">HOSPITAL VIDA PLENA</text>
  <g fill="#9fd8ec"><rect x="162" y="118" width="36" height="30" rx="3"/><rect x="216" y="118" width="36" height="30" rx="3"/><rect x="270" y="118" width="36" height="30" rx="3"/><rect x="324" y="118" width="36" height="30" rx="3"/><rect x="378" y="118" width="36" height="30" rx="3"/><rect x="432" y="118" width="36" height="30" rx="3"/><rect x="162" y="168" width="36" height="30" rx="3"/><rect x="216" y="168" width="36" height="30" rx="3"/><rect x="270" y="168" width="36" height="30" rx="3"/><rect x="324" y="168" width="36" height="30" rx="3"/><rect x="378" y="168" width="36" height="30" rx="3"/><rect x="432" y="168" width="36" height="30" rx="3"/><rect x="162" y="218" width="36" height="30" rx="3"/><rect x="216" y="218" width="36" height="30" rx="3"/><rect x="270" y="218" width="36" height="30" rx="3"/><rect x="324" y="218" width="36" height="30" rx="3"/><rect x="378" y="218" width="36" height="30" rx="3"/><rect x="432" y="218" width="36" height="30" rx="3"/></g>
  <rect x="290" y="268" width="60" height="52" fill="#10283d"/><rect x="296" y="274" width="48" height="46" fill="#5fb3c9"/>
  <circle cx="320" cy="200" r="46" fill="#e0453a" stroke="#fff" stroke-width="6"/>
  <path d="M310 172h20v18h18v20h-18v18h-20v-18h-18v-20h18z" fill="#fff"/>
  <g font-family="Arial,sans-serif" font-weight="800" font-size="13" text-anchor="middle">
    <rect x="22" y="232" width="96" height="26" rx="13" fill="#e53935"/><text x="70" y="250" fill="#fff">Vermelho</text>
    <rect x="22" y="264" width="96" height="26" rx="13" fill="#fb8c00"/><text x="70" y="282" fill="#fff">Laranja</text>
    <rect x="22" y="296" width="96" height="26" rx="13" fill="#fbc02d"/><text x="70" y="314" fill="#1b1b1b">Amarelo</text>
  </g>
  <g transform="translate(548 250)"><circle r="44" fill="#fff" opacity=".95"/><path d="M-22 -18 v20 a22 22 0 0 0 44 0 v-20" fill="none" stroke="#10283d" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="24" r="0"/><path d="M0 24 v6" stroke="#10283d" stroke-width="6"/><circle cx="0" cy="34" r="8" fill="#0e9f8c"/></g>
  <path d="M20 40 h60 l12 -22 l14 44 l12 -22 h70" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" opacity=".85"/>
</svg>`;

const CAPA_BALLFIGHT = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="bfc" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#2a2160"/><stop offset="1" stop-color="#07060f"/></radialGradient>
    <radialGradient id="bfa" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#bcd4ff"/><stop offset=".45" stop-color="#4f8cff"/><stop offset="1" stop-color="#1d3f99"/></radialGradient>
    <radialGradient id="bfb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd59a"/><stop offset=".45" stop-color="#ff7b00"/><stop offset="1" stop-color="#9d0208"/></radialGradient>
    <radialGradient id="bfl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffb703" stop-opacity="0"/></radialGradient>
    <linearGradient id="bft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#c8bcff"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#bfc)"/>
  <g stroke="#8b7bff" stroke-opacity=".12">
    <path d="M0 60H640M0 120H640M0 180H640M0 240H640M0 300H640M80 0V360M160 0V360M240 0V360M320 0V360M400 0V360M480 0V360M560 0V360"/>
  </g>
  <rect x="24" y="22" width="592" height="316" rx="16" fill="none" stroke="#8b7bff" stroke-width="4"/>
  <g fill="none" stroke-linecap="round">
    <path d="M60 300 L320 170" stroke="#4f8cff" stroke-width="40" stroke-opacity=".18"/>
    <path d="M580 70 L330 175" stroke="#ff7b00" stroke-width="60" stroke-opacity=".2"/>
    <path d="M580 70 L330 175" stroke="#ffd166" stroke-width="18" stroke-opacity=".8"/>
    <path d="M580 70 L330 175" stroke="#fff" stroke-width="6"/>
  </g>
  <circle cx="320" cy="172" r="120" fill="url(#bfl)"/>
  <g stroke="#0b0a14" stroke-width="6" stroke-linejoin="round">
    <path d="M300 118 L334 74 L346 82 L312 128 Z" fill="#e8eef7"/>
    <rect x="284" y="120" width="26" height="12" rx="3" fill="#c9a227" transform="rotate(-52 297 126)"/>
    <path d="M480 132 q40 -80 110 -66 q-30 20 -26 44 q-30 -6 -44 18 q-22 -10 -40 4 z" fill="#9d0208"/>
    <path d="M400 132 q-40 -80 -96 -72 q26 20 22 44 q26 -4 38 18 q18 -8 36 10 z" fill="#9d0208"/>
    <circle cx="230" cy="200" r="72" fill="url(#bfa)"/>
    <circle cx="440" cy="176" r="64" fill="url(#bfb)"/>
  </g>
  <ellipse cx="205" cy="172" rx="24" ry="13" fill="#fff" opacity=".35" transform="rotate(-30 205 172)"/>
  <ellipse cx="418" cy="150" rx="20" ry="11" fill="#fff" opacity=".35" transform="rotate(-30 418 150)"/>
  <g font-family="Arial Black,Arial,sans-serif" font-weight="900" text-anchor="middle" stroke="#0b0a14" stroke-width="8" paint-order="stroke" fill="#fff">
    <text x="230" y="216" font-size="46">100</text>
    <text x="440" y="192" font-size="40">87</text>
  </g>
  <g fill="#fff">
    <path d="M330 150 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6z"/>
    <circle cx="372" cy="226" r="4"/><circle cx="296" cy="112" r="3"/><circle cx="352" cy="128" r="3"/>
  </g>
  <text x="320" y="330" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-style="italic" font-size="54" fill="url(#bft)" stroke="#2a1f78" stroke-width="6" paint-order="stroke">BALL FIGHT</text>
</svg>`;

const CAPA_XEQUE = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <rect width="640" height="360" fill="#d3d8dc"/>
  <path d="M80 0h80v80h-80zM240 0h80v80h-80zM400 0h80v80h-80zM560 0h80v80h-80zM0 80h80v80h-80zM160 80h80v80h-80zM320 80h80v80h-80zM480 80h80v80h-80zM80 160h80v80h-80zM240 160h80v80h-80zM400 160h80v80h-80zM560 160h80v80h-80zM0 240h80v80h-80zM160 240h80v80h-80zM320 240h80v80h-80zM480 240h80v80h-80zM80 320h80v80h-80zM240 320h80v80h-80zM400 320h80v80h-80zM560 320h80v80h-80z" fill="#64768a"/>
  <rect x="400" y="160" width="80" height="80" fill="#ef5a5f"/><rect x="160" y="160" width="80" height="80" fill="#f2c94c"/>
  <g transform="translate(70 -8) scale(5.6)" fill="#fff" stroke="#23282e" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M13.5 32c-.5-6.5 6.5-9 6.8-13.5-2 1.2-3.8 3.6-6.8 4.7-2.2.8-4.5-1.5-3.8-3.8.8-2.4 2.8-4 3.7-7.2.7-2.2 2.2-3.7 4.3-4.7L18 4l4.2 3c8.3.4 12.6 8 12 17.5-.2 3-.9 5-1.7 7.5z"/><path d="M27 11.5c3.2 3 4 8 3.4 13" fill="none"/><circle cx="18.3" cy="13.3" r="1.1" fill="#23282e" stroke="none"/><path d="M10 38.5h26v-2.5c0-2.5-2-4-4-4H14c-2 0-4 1.5-4 4z"/></g>
  <g transform="translate(556 24) rotate(90) scale(5)" fill="#23282e" stroke="#eef1f4" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M21 3.5h3v2.8h3v3h-3V14h-3V9.3h-3v-3h3z"/><path d="M22.5 13c-2.6 0-4 2.4-3 5.5-4.5-3.5-11.5-1-11.5 4.5 0 4 4.5 5.5 6 9h17c1.5-3.5 6-5 6-9 0-5.5-7-8-11.5-4.5 1-3.1-.4-5.5-3-5.5z"/><path d="M22.5 19v9" fill="none"/><path d="M10 38.5h25v-2.5c0-2.5-2-4-4-4H14c-2 0-4 1.5-4 4z"/></g>
  <rect y="262" width="640" height="98" fill="#16191d"/>
  <text x="320" y="333" text-anchor="middle" font-family="Bahnschrift,Arial Narrow,Arial,sans-serif" font-weight="700" font-size="66" fill="#f2c94c">XEQUE NA IA</text>
</svg>`;

const CAPA_ESCURIDAO = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <rect width="640" height="360" fill="#000"/>
  <image width="640" height="360" style="image-rendering:pixelated" href="data:image/png;base64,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"/>
</svg>`;

const CAPA_FNIF = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <rect width="640" height="360" fill="#120403"/>
  <image width="640" height="360" href="data:image/webp;base64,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"/>
</svg>`;

const CAPA_QUASEINFINITO = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <rect width="640" height="360" fill="#e9c873"/>
  <image width="640" height="360" href="data:image/png;base64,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"/>
</svg>`;

const CAPA_AVESSO = `
<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <rect width="640" height="360" fill="#2b1a26"/>
  <image width="640" height="360" href="data:image/webp;base64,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"/>
</svg>`;

window.ARCADIA_VERSAO = "1.66.0";

window.JOGOS = [
  {
    id: "avesso-da-escola",
    versao: "1.0.0", // a mesma do arquivo do jogo (AV.VERSAO)
    atualizadoEm: "2026-12-27",
    nome: "O Avesso da Escola",
    genero: "Quebra-cabeça",
    subgenero: "Minijogos de ciência, matemática e religiões (educativo)",
    corGenero: "#d9502f",
    tags: ["Educativo", "Minijogos", "Ciência", "Matemática", "Religiões", "Minecraft", "Difícil", "Curiosidades", "Quebra-cabeça", "Single-player", "Celular"],
    criadoEm: "2026-12-27",
    lancadoEm: "2026-12-27T04:10:05-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Várias horas (progresso salvo)",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/avesso-da-escola/index.html",
    capa: CAPA_AVESSO,
    sinopse:
      "Embaixo da escola tem nove andares que não estão na planta. Trinta minijogos difíceis sobre o que quase ninguém ensina: números impossíveis, sementes de mundo, religiões, átomos e perguntas sem resposta.",
    descricao: [
      "Você desce de elevador com o Cavaco, um tatu que cuida do prédio escondido embaixo da escola. Cada sala é um minijogo, e cada minijogo é a própria ideia: não tem prova nem pergunta de múltipla escolha.",
      "Você corta cabeças de uma hidra que a matemática garante que morre, hospeda infinitas pessoas num hotel lotado, vence um jogo que só partículas emaranhadas vencem, quebra uma cifra de cem letras e monta a agenda de um centro com treze grupos de fé e de sem religião.",
      "Um andar inteiro é sobre jogos por dentro: por que a mesma semente cria o mesmo mundo, por que a sorte do jogo não é sorte, por que o Pac-Man quebra na fase 256.",
      "Cada nível vencido acende uma lâmpada e guarda uma ficha com a fonte. No caderno há mais 184 curiosidades abertas desde o começo, 49 delas de Minecraft, com dicas que servem na hora de jogar.",
      "É difícil de propósito. Errar mostra o motivo, e a dica é de graça. A ideia é de Heitorcoser."
    ],
    mecanicas: [
      "30 minijogos diferentes com 4 níveis cada: 120 lâmpadas",
      "9 andares: números gigantes, jogos por dentro, matemática torta, o muito pequeno, coisas vivas, céu e tempo, fés do mundo, máquinas e enganos, o que ninguém sabe",
      "Fichas marcadas como fato, hipótese ou curiosidade, sempre com a fonte",
      "Arquivo com 184 curiosidades e busca, 12 operações desconhecidas e 14 perguntas em aberto",
      "Galeria dos maiores números já descritos e salão com 16 tradições, em ordem alfabética",
      "Três dicas por nível, sem custo",
      "Dois finais"
    ],
    controles: [
      ["Tocar", "Entra na sala, escolhe peças e aperta botões"],
      ["Arrastar", "Mira, gira, desenha e move peças"],
      ["Bolinhas no alto", "Escolhem o nível da sala"],
      ["Dica", "Mostra uma ajuda de cada vez"],
      ["Esc", "Volta (no computador)"]
    ],
    avisos: "O jogo apresenta religiões com o mesmo respeito e não diz qual está certa. Em Opções dá para reduzir o movimento e desligar sons e música.",
    tecnologia: [
      "Canvas 2D, sem biblioteca e sem imagens prontas: desenhos no estilo de livro de ciência antigo, com pincel seco e borda de impressão",
      "Simulações de verdade: relatividade, gravidade, genética, máquinas de Turing, ruído de Perlin",
      "Sons e música sintetizados na hora",
      "158 páginas de referência, listadas dentro do jogo",
      "Funciona sem internet; progresso salvo no aparelho e na conta da Arcádia"
    ]
  },
  {
    id: "quase-infinito",
    versao: "1.1.0", // a mesma do arquivo do jogo (QI.VERSAO)
    atualizadoEm: "2026-12-27",
    nome: "Quase Infinito",
    genero: "Sandbox",
    subgenero: "Combinar elementos (alquimia sem fim)",
    corGenero: "#d63a26",
    tags: ["Sandbox", "Combinações", "Elementos", "Descoberta", "Easter eggs", "Tabela periódica", "Relaxante", "Humor", "Single-player", "Celular"],
    criadoEm: "2026-12-27",
    lancadoEm: "2026-12-27T01:44:12-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Sem fim (progresso salvo)",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/quase-infinito/index.html",
    capa: CAPA_QUASEINFINITO,
    novidades: "Versão 1.1: mais 379 descobertas, 36 ditados populares, 70 segredos, encomendas para entregar, 40 conquistas e estampas para o papel. Seu progresso continua.",
    sinopse:
      "Um papel vazio e onze começos: fogo, água, terra, frio, calor, vento e cinco elementos da tabela periódica. Junte tudo com tudo e veja até onde vai.",
    descricao: [
      "QUASE INFINITO começa com um papel em branco. Você puxa uma figura, solta em cima de outra e nasce uma terceira. Que também junta.",
      "São 1.244 descobertas com receita própria, e dá para chegar em todas a partir dos onze começos: bicho, comida, máquina, planeta, gente, sentimento e os 118 elementos da tabela periódica.",
      "Quando a dupla não tem receita, o jogo inventa na hora, com nome e desenho: capivara no trem, coruja de cobre, chuva de sapatos. Só com duas misturas em cima das descobertas, são cerca de 387 milhões de resultados diferentes. Invenção também junta com invenção, até virar lenda.",
      "Tem gente fazendo encomenda, ditado popular levado ao pé da letra e 70 segredos espalhados. Alguns não ficam quietos no papel quando nascem.",
      "A ideia é de Heitorcoser. Figuras, sons e textos são originais, no estilo da xilogravura de cordel."
    ],
    mecanicas: [
      "Papel sem fim para arrastar, juntar, copiar e espalhar",
      "1.244 descobertas com frase e receitas, todas alcançáveis desde o começo",
      "Toda dupla dá em alguma coisa: o que não tem receita vira invenção",
      "Juntar dois elementos soma os prótons, até o 118",
      "Quem passa de quatro partes vira lenda, com moldura",
      "Encomendas: a Dona Zefa quer um bicho de ouro, e dá para fazer",
      "40 conquistas e estampas de papel para liberar",
      "70 segredos e palavras escondidas na busca",
      "Livro com tudo o que você achou, por assunto, e a tabela periódica para completar",
      "Dica quando travar, dez cores de papel e figura para salvar"
    ],
    controles: [
      ["Arrastar", "Puxe da gaveta e solte em cima de outra figura"],
      ["Toque simples na gaveta", "Põe a figura no papel"],
      ["Toque duplo", "Faz uma cópia"],
      ["Segurar", "Abre a ficha da figura"],
      ["Dois dedos / roda do mouse", "Aproxima e afasta"],
      ["Levar até a gaveta / botão direito", "Tira do papel"]
    ],
    avisos: "Alguns segredos fazem a tela tremer ou piscar de leve. Em Mais dá para ligar o modo com menos movimento e desligar os sons.",
    tecnologia: [
      "Canvas 2D, sem biblioteca e sem imagens prontas: cada figura é cortada por código, como carimbo de madeira",
      "Uma gramática própria monta nome, gênero, plural e desenho de cada invenção",
      "Sons e viola sintetizados na hora",
      "Funciona sem internet; progresso salvo no aparelho e na conta da Arcádia"
    ]
  },
  {
    id: "four-nights-in-forest",
    versao: "1.0.1", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-27",
    nome: "Four Nights in Forest",
    genero: "Terror",
    subgenero: "Sobrevivência em primeira pessoa (FNIF 1)",
    corGenero: "#d2481f",
    tags: ["Terror", "3D", "Sustos", "Sobrevivência", "Série FNIF", "Bichos", "Primeira pessoa", "Single-player", "Celular"],
    criadoEm: "2026-12-27",
    lancadoEm: "2026-12-27T01:14:11-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Noites de 4 a 6 min, cerca de 1 hora (progresso salvo)",
    classificacao: "14+",
    finais: 3,
    caminho: "jogos/four-nights-in-forest/index.html",
    capa: CAPA_FNIF,
    novidades: "Versão 1.0.1: lanterna consertada. A luz sai de onde você olha, sem atraso, ilumina mais e não trava o jogo ao acender.",
    sinopse:
      "Junho de 1987. Você aceitou vigiar uma torre na serra por quatro noites. A bateria acaba, o gerador fica lá embaixo, e a mata não está vazia.",
    descricao: [
      "FOUR NIGHTS IN FOREST é o primeiro jogo da série FNIF. Você é o novo vigia da Torre 1, na Serra do Breu, e precisa ficar acordado até as seis da manhã, quatro noites seguidas.",
      "Lá em cima, tudo depende da bateria: a luminária, a lanterna e a trava do alçapão. Quando ela acaba, é preciso descer a escada, seguir as estacas brancas pela mata e ligar o próximo gerador na mão.",
      "Cada bicho tem uma regra. Um sobe pelo ferro, outro só anda quando você não olha, outro bate no alçapão com a voz do seu colega. Quem aprende a ouvir, sobrevive.",
      "O vigia que ficava aí antes de você deixou oito folhas espalhadas pela mata. Quem junta todas descobre outro final.",
      "A ideia é de Heitorcoser. Bichos, lugar, sons e história são originais, feitos para este jogo."
    ],
    mecanicas: [
      "Quatro noites diferentes: céu limpo, neblina, tempestade e lua vermelha",
      "Bateria que acaba e quatro geradores para trocar lá embaixo, no escuro",
      "A Escora sobe a torre: ouça de que lado raspa e segure a luz nela",
      "O Rastro só anda quando você não olha para ele",
      "A Olheira canta antes de pousar: apague tudo",
      "O Compadre finge ser gente: peça a senha antes de abrir",
      "O Guará-Cego caça pelo som, as mariposas comem a bateria e a Torre 2 está cada noite mais perto",
      "Oito folhas escondidas, um final verdadeiro e o modo Pesadelo"
    ],
    controles: [
      ["Celular", "Dedo esquerdo anda (empurre até o fim para correr), dedo direito olha"],
      ["Botões na tela", "Luz, abaixar e a ação que aparece conforme o lugar"],
      ["WASD / Setas", "Andar; Shift corre"],
      ["Mouse", "Olhar; o clique liga a luz"],
      ["E / Q / F / C", "Ação, segunda ação, luz e abaixar"],
      ["Esc / P", "Pausa e opções"]
    ],
    avisos: "Recomendado para 14 anos ou mais. Tem sustos fortes, gritos e clarões. As opções diminuem os clarões e o tremor da câmera. Jogue com fone de ouvido.",
    tecnologia: [
      "three.js (WebGL 2), com luz, neblina e tratamento de imagem próprios",
      "Bichos e objetos esculpidos por código, com esqueleto e passos calculados na hora",
      "Texturas pintadas por programa, sem imagens prontas",
      "71 sons e músicas sintetizados para este jogo",
      "Progresso salvo no aparelho e na conta da Arcádia"
    ]
  },
  {
    id: "escuridao",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-25",
    nome: "Escuridão",
    genero: "RPG",
    subgenero: "RPG de chefões e história (estilo Undertale)",
    corGenero: "#08d022",
    tags: ["RPG", "Pixel art", "História", "Triste", "Chefões", "Difícil", "Trilha original", "Single-player", "Celular"],
    criadoEm: "2026-12-25",
    lancadoEm: "2026-12-25T03:12:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Cerca de 2 horas (progresso salvo)",
    classificacao: "16+",
    finais: 1,
    caminho: "jogos/escuridao/index.html",
    capa: CAPA_ESCURIDAO,
    novidades: "Versão 1.1: escolha entre Fácil, Normal e Difícil ao começar, e troque quando quiser nas opções, na pausa ou depois de perder.",
    sinopse:
      "Faz dois meses que Yuta não sai do quarto. Com três almas do lado, ele atravessa a própria escuridão para conseguir escrever a última página do diário.",
    descricao: [
      "ESCURIDÃO conta a história de Yuta Sakamoto e Yakamatsu. Eles se conheceram num hospital, aos doze anos, quando ela errou de quarto e decidiu ficar.",
      "Agora ela se foi, e a tristeza dele virou um lugar com sete chefes dentro. Ninguém pode ser poupado, porque todos moram na cabeça dele. Perder faz parte: você levanta e continua da mesma luta.",
      "Entre as lutas você anda por ruas que não dormem, teatros de máscaras e corredores sem fim, conversa com quem mora lá, senta perto da fogueira e junta as páginas do diário.",
      "No fim, uma amiga da faculdade, Kazumira Satõ, chama ele de volta com uma mensagem por dia. E os dois descobrem que têm mais em comum do que queriam.",
      "A história é de Heitorcoser. É um jogo triste, sobre luto e sobre pedir ajuda, e termina de manhã."
    ],
    mecanicas: [
      "Três almas para trocar no meio da luta: Força investe, Determinação atira, Esperança defende",
      "Sete chefes difíceis, cada um com regras próprias, e o último com três formas",
      "Sete lugares para explorar, com enigmas e gente para conversar",
      "O diário completo, com 22 páginas, para ler quando quiser",
      "Páginas perdidas e uma gata escondida em cada lugar",
      "Mais de 25 músicas originais e efeitos feitos com sons de objetos",
      "Três dificuldades: Fácil, Normal e Difícil, que dá para trocar no meio do jogo",
      "Modo Pesadelo e escolha de fase depois do final"
    ],
    controles: [
      ["Setas / WASD", "Andar, desviar e mexer nos menus"],
      ["Z / Enter", "Confirmar, conversar e usar o poder da alma"],
      ["X / Shift", "Trocar de alma e correr; segurar pula uma cena"],
      ["Esc / P", "Pausa, opções e diário"],
      ["Celular", "Direcional à esquerda, botões A e B à direita"]
    ],
    avisos: "Recomendado para 16 anos ou mais. Fala de morte, luto, doença e depressão, e mostra uma crise forte. Há uma tentativa de suicídio, que não aparece na tela. Se você não estiver bem, converse com alguém: o CVV atende de graça, 24 horas, pelo 188 ou em cvv.org.br. As opções têm um modo com menos tremor e clarões.",
    tecnologia: [
      "Canvas 2D em pixel art, sem motor de jogo e sem imagens prontas: todos os desenhos são feitos por código",
      "Cada figura tem três versões tortas que se alternam, como um desenho refeito à mão",
      "Músicas e efeitos sintetizados por um programa próprio e gravados em MP3",
      "Progresso salvo no aparelho"
    ]
  },
  {
    id: "xeque-na-ia",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-24",
    nome: "Xeque na IA",
    genero: "Estratégia",
    subgenero: "Xadrez contra inteligência artificial",
    corGenero: "#f59e0b",
    tags: ["Xadrez", "Estratégia", "IA", "Qwen", "Para iniciantes", "Tabuleiro", "2 jogadores", "Educativo", "Celular"],
    criadoEm: "2026-12-24",
    lancadoEm: "2026-12-24T01:36:49-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Partidas de 5 a 30 min",
    classificacao: "Livre",
    finais: 3,
    caminho: "jogos/xeque-na-ia/index.html",
    capa: CAPA_XEQUE,
    novidades: "Lançamento: xadrez contra a IA que você escolher (com a sua chave de API), contra o robô sem chave ou em duas pessoas, com treinador para iniciantes.",
    sinopse:
      "Desafie o Qwen, o GPT, o Gemini ou outra IA no xadrez. Está começando? O treinador dá dicas e avisa antes de você entregar uma peça.",
    descricao: [
      "XEQUE NA IA é xadrez contra a inteligência artificial que você escolher. Cole a sua chave de API, escolha o modelo e jogue: a cada lance, a IA conta em português o que está planejando.",
      "Não tem chave? Jogue contra o robô da casa, em três níveis, ou com outra pessoa no mesmo aparelho.",
      "Quem está começando tem um treinador do lado. Ele mostra aonde cada peça pode ir, marca as que estão em perigo, dá dicas em dois passos, avisa antes de um lance ruim e deixa voltar quantos lances você quiser. Dá até para o adversário começar sem uma torre ou sem a dama.",
      "O jogo nasceu de uma partida real entre duas IAs, Claude contra Qwen. Ela está no menu para assistir, com os comentários dos dois lados."
    ],
    mecanicas: [
      "Contra IA: Groq (tem plano grátis), OpenRouter, Google Gemini, OpenAI ou outro provedor compatível",
      "Busca sozinho os modelos que a sua chave libera",
      "Robô sem chave em três níveis: Iniciante, Normal e Forte",
      "Duas pessoas no mesmo aparelho",
      "Treinador que avisa antes de um lance ruim e comenta suas jogadas",
      "Dica em dois passos: primeiro a peça, depois o lance e o motivo",
      "Peças em perigo marcadas no tabuleiro",
      "Vantagem: o adversário joga sem uma torre ou sem a dama",
      "Voltar lances, rever a partida e continuar depois",
      "Regras completas: roque, en passant, promoção, afogamento, repetição e 50 lances"
    ],
    controles: [
      ["Tocar ou clicar", "Escolhe a peça e depois a casa"],
      ["Arrastar", "Leva a peça até a casa"],
      ["Dica", "Um toque mostra a peça, dois mostram o lance"],
      ["Teclado", "Tab anda pelas casas, Enter escolhe"]
    ],
    avisos: "Para jogar contra uma IA de fora você usa a sua própria chave de API, e o provedor pode cobrar pelo uso. A chave e os lances vão direto do seu aparelho para o provedor: a Arcádia não recebe nem guarda a chave. As IAs de conversa às vezes erram no xadrez, e isso faz parte da graça.",
    tecnologia: [
      "HTML, CSS e JavaScript, sem bibliotecas",
      "Regras próprias, conferidas com contagens de lances conhecidas (perft)",
      "Robô e treinador com busca alfa-beta num Web Worker",
      "IAs pela API compatível com OpenAI, direto do navegador",
      "Peças desenhadas em SVG e sons com Web Audio API"
    ]
  },
  {
    id: "ball-fight",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-21",
    nome: "Ball Fight",
    genero: "Ação",
    subgenero: "Luta de bolas com física (PvP e sandbox)",
    corGenero: "#8b7bff",
    tags: ["Ação", "Física", "PvP", "Multiplayer", "Ranqueada", "Sandbox", "Coleção", "Pro e Pro Max", "Celular"],
    criadoEm: "2026-12-21",
    lancadoEm: "2026-12-21T16:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Lutas de 30 s a 1 min e meio",
    classificacao: "10+",
    finais: 1,
    caminho: "jogos/ball-fight/index.html",
    capa: CAPA_BALLFIGHT,
    novidades: "Versão 1.1: três bolas novas de terror urbano, com tentáculos e asas de cristal vermelho: Cauda Escarlate, Devorador Mascarado e Asa de Cristal Rubro. A conta do criador da Arcádia tem todas as bolas.",
    sinopse:
      "Bolas quicam sozinhas pela arena e quem bate é a física. Você só escolhe a hora de soltar cada poder. Colecione 36 bolas, abra baús e suba do Bronze até Lenda na ranqueada.",
    descricao: [
      "BALL FIGHT é uma arena de bolas que lutam com física. O movimento é todo da física: as bolas quicam nas paredes, batem umas nas outras e giram as armas sozinhas. Fora do sandbox, você controla só os poderes e os ataques especiais, na hora que quiser.",
      "São 36 bolas originais com temas de anime, terror urbano, desenho, jogos, fantasia e coisas totalmente aleatórias: samurai do vento, feiticeiro estelar, mecha gigante, buraco negro, relojoeiro que para o tempo, pato de borracha e muito mais. Muitas têm duas ou três habilidades, e as mais raras têm um especial que carrega com o dano.",
      "Jogue contra bots em cinco dificuldades (as mais difíceis dão mais moedas), monte lutas no sandbox, entre no multiplayer, suba na ranqueada (Bronze, Prata, Ouro, Diamante, Mestre, Grão-Mestre e Lenda, sempre contra gente da sua liga) ou crie uma sala com código para jogar com um amigo.",
      "Quem começa só tem a bola inicial. As moedas abrem baús com bolas novas, e bola repetida sobe de nível. O plano Pro libera duas bolas exclusivas, 50% a mais de moedas e sandbox com todas as bolas e até 6 de uma vez. O Pro Max libera mais duas exclusivas, o dobro de moedas e um baú raro grátis por dia."
    ],
    mecanicas: [
      "Movimento 100% físico: quiques, colisões e armas que giram sozinhas",
      "Você controla só os poderes (até 3 por bola) e o especial carregado pelo dano",
      "36 bolas originais em 7 raridades, com 2 exclusivas Pro e 2 exclusivas Pro Max",
      "Armas que se chocam e aparam golpes e projéteis",
      "Contra bot em 5 dificuldades: Fácil, Normal, Difícil, Insano e Pesadelo",
      "Sandbox: escolha as bolas, a arena e a vida, e assista (até 6 bolas no Pro)",
      "Multiplayer 1 contra 1, ranqueada por liga e sala com código para amigos",
      "Ligas Bronze, Prata, Ouro, Diamante, Mestre, Grão-Mestre e Lenda",
      "Baús Simples, Raro e Épico, baú grátis todo dia e bolas que sobem até o nível 10",
      "Seis arenas, sobrecarga depois de 70 segundos e cortes de cena nos especiais"
    ],
    controles: [
      ["Botões de poder", "Toque para soltar cada habilidade (no PC: 1, 2 e 3)"],
      ["Especial", "Botão dourado que enche com o dano causado e recebido"],
      ["Auto", "Deixa a bola usar os poderes sozinha (fora do online)"],
      ["Sandbox", "Velocidade 0,5x a 4x e recomeçar a luta"]
    ],
    avisos: "Partidas online usam conexão direta entre os aparelhos (PeerJS). Todas as bolas e nomes são inventados. O jogo é grátis; os planos Pro e Pro Max só liberam extras.",
    tecnologia: [
      "HTML, CSS e JavaScript, sem motor de jogo",
      "Física própria em 60 passos por segundo, desenho em Canvas 2D com brilho aditivo e partículas",
      "Multiplayer com PeerJS: quem cria a sala simula e manda o estado 20 vezes por segundo",
      "Sons gerados com Web Audio API",
      "Progresso salvo no aparelho e na nuvem da conta da Arcádia"
    ]
  },
  {
    id: "a-escolha",
    versao: "1.1.1", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-21",
    nome: "A Escolha",
    genero: "Simulação",
    subgenero: "Simulador de vida em escolhas (estilo BitLife)",
    corGenero: "#e4572e",
    tags: ["Simulação", "Vida", "Escolhas", "Carreiras", "BOPE", "Facções", "Milhares de finais", "Pro e Pro Max", "Celular"],
    criadoEm: "2026-12-21",
    lancadoEm: "2026-12-21T02:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Uma vida em 10–30 min (sem fim, dá para seguir com os filhos)",
    classificacao: "14+",
    finais: 8131,
    caminho: "jogos/a-escolha/index.html",
    capa: CAPA_AESCOLHA,
    novidades: "Versão 1.1: 26 países com cidades, nomes e idiomas, mudar de país com visto e cidadania, 255 situações de escolha e a escola agora termina na idade certa. PM e BOPE só no Brasil, e o BOPE fica no Rio de Janeiro.",
    sinopse:
      "Você nasce, e o resto é com você. Estude, trabalhe, namore, case, tenha filhos, vire astro, presidente, operador do BOPE ou chefão de facção. Cada escolha em balão leva a um dos mais de 8 mil finais.",
    descricao: [
      "A ESCOLHA é um simulador de vida em 2D. A cada ano aparecem situações em balões e você escolhe o que fazer: estudar ou colar, fazer bullying ou defender o colega, aceitar o suborno ou recusar, casar ou fugir.",
      "Você nasce no Brasil ou em outro dos 26 países, na favela, na roça ou na cidade grande, cada lugar com situações e empregos próprios. Dá para aprender idiomas e se mudar de país com visto de trabalho, de estudante ou sem documentos. São 66 carreiras e quase 300 cargos: médico, juiz, astronauta, MC, peão de rodeio, presidente da República, Polícia Militar e BOPE (com a carta do Curso de Operações Especiais) e as cinco facções inventadas, do Novato ao Chefão.",
      "Crimes, julgamentos e prisão, casas do barraco à ilha particular, carros, viagens de avião, trem, metrô ou navio, bichos de estimação, doenças, herança e a chance de continuar a vida como seu filho. Alguns momentos viram minijogos: tiro ao alvo, fuga, cofre, prova e racha.",
      "O jogo inteiro é grátis. O plano Pro deixa escolher talento, carreira dos sonhos, onde nascer, família e aparência. O Pro Max traz máquina do tempo, Modo Deus, dois talentos e nascer na realeza."
    ],
    mecanicas: [
      "Uma vida ano a ano, com 255 situações de escolha em balões",
      "26 países, cada um com cidades, nomes, idioma, salários e situações próprias",
      "Aprender idiomas, emigrar com visto de trabalho, de estudante ou sem documentos, e ganhar cidadania",
      "Nascer na favela, na roça ou na cidade grande, cada uma com eventos e empregos próprios",
      "66 carreiras e 294 cargos, com entrevistas, concursos, promoções e aposentadoria",
      "Carreira completa da PM ao BOPE: concurso, academia, carta lacrada e curso de operações especiais em três fases",
      "Cinco facções inventadas, com serviços, guerra de facções, batidas policiais e desafio pelo posto de chefão",
      "Crimes, bullying na escola, julgamento com advogado, prisão, condicional e fugas",
      "Namoro, casamento, filhos, netos, amigos, inimigos e bichos de estimação",
      "Casas do barraco no morro à ilha particular, carros, barcos, jatinho e financiamento",
      "Viagens e mudanças de avião, trem, metrô, ônibus, carro, moto ou navio",
      "Minijogos 2D: tiro ao alvo, pista de obstáculos, fuga, cofre, prova e racha",
      "8.131 finais (tipo de vida × causa × fase da vida) mais 31 finais raros, no Livro de Finais",
      "Continuar como filho ou filha depois de morrer, geração após geração"
    ],
    controles: [
      ["Botão Idade", "Avança um ano de vida"],
      ["Balões", "Toque na escolha que você quer"],
      ["Carreira, Bens, Relações, Atividades", "Menus de baixo para agir na vida"],
      ["Minijogos", "Toque na tela (ou espaço) para pular e atirar"]
    ],
    avisos: "Tem crimes, facções criminosas inventadas, prisão, bullying e morte, sempre sem sangue e sem detalhes. Todos os nomes de facções, empresas, marcas e redes sociais são inventados. O jogo é grátis. Planos Pro e Pro Max só liberam extras.",
    tecnologia: [
      "HTML, CSS e JavaScript, sem bibliotecas",
      "Retratos de pessoas e bichos desenhados por código em SVG, que envelhecem e herdam traços dos pais",
      "Minijogos em Canvas 2D",
      "Sons gerados com Web Audio API",
      "Vidas e finais salvos no aparelho"
    ]
  },
  {
    id: "hospital-vida-plena",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-21",
    nome: "Hospital Vida Plena",
    genero: "Simulação",
    subgenero: "Gestão hospitalar e raciocínio clínico (educativo)",
    corGenero: "#0e9f8c",
    tags: ["Educativo", "Medicina", "Gestão", "Simulação", "Celular"],
    criadoEm: "2026-12-21",
    lancadoEm: "2026-12-21T01:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Livre (sem fim)",
    classificacao: "12+",
    finais: 1,
    caminho: "jogos/hospital-vida-plena/index.html",
    capa: CAPA_HOSPITAL,
    sinopse:
      "Você dirige um pronto-socorro. Converse com o paciente, examine, peça exames e chegue ao diagnóstico por eliminação entre 37 doenças reais. Depois contrate médicos, construa setores e faça do hospital uma referência.",
    descricao: [
      "Hospital Vida Plena é um jogo educativo de raciocínio clínico e gestão. Cada paciente chega com uma queixa e sinais vitais; a recepção já classifica o risco pelas cores do Protocolo de Manchester e os mais graves vão para o topo da fila.",
      "No atendimento você conversa, faz o exame físico e pede exames. A lista de hipóteses encolhe sozinha: cada dado coletado descarta as doenças que não combinam (idade, sexo, febre, saturação, achados e resultados), até sobrar uma.",
      "O guia mostra o próximo passo, a conduta essencial e os exames obrigatórios antes de certos tratamentos, como a tomografia antes da trombólise no AVC. Dá para desligar o guia e a triagem automática para treinar sozinho.",
      "Fora do consultório, contrate médicos de 16 especialidades, com níveis, traços e turnos, construa 21 setores e pesquise inovações. Jogo educativo com protocolos simplificados: não substitui avaliação médica.",
    ],
    mecanicas: [
      "37 doenças reais em 15 especialidades, de infarto e AVC a dengue, sepse e parto",
      "Diagnóstico por eliminação com diferencial ao vivo e o motivo de cada descarte",
      "Recepção que classifica o risco (Manchester), ou você mesmo classifica",
      "Guia com próximo passo, conduta essencial e exames obrigatórios antes do tratamento",
      "Equipe: 16 especialidades, 4 níveis (Residente a Referência), traços e turnos; médico ocioso assume casos que esperam mais de 45 min",
      "21 setores para construir, pesquisas, eventos do dia, leitos de enfermaria e UTI",
      "Feito para celular (menu inferior, atendimento em tela cheia) e para PC (fila ao lado, atendimento em duas colunas)",
    ],
    controles: [
      ["Toque / clique", "Escolher pacientes, perguntas, exames e condutas"],
      ["Espaço", "Pausar ou continuar (PC)"],
      ["N", "Chamar o próximo paciente (PC)"],
      ["Esc", "Fechar janela ou atendimento (PC)"],
    ],
    avisos: "Jogo educativo com protocolos clínicos simplificados. Não substitui avaliação médica. Em emergência, ligue 192 (SAMU). Fala de doenças graves, overdose e morte de pacientes.",
    tecnologia: ["HTML5", "JavaScript puro", "Salva no aparelho (localStorage)"],
  },
  {
    id: "tudo-pode",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-20",
    nome: "Tudo Pode",
    plano: "pro", // só para quem tem o plano Pro (ou Pro Max). A plataforma e o próprio jogo conferem.
    genero: "Sandbox",
    subgenero: "Mundo aberto aleatório (faça qualquer coisa)",
    corGenero: "#ff4fa3",
    tags: ["Sandbox", "Mundo aberto", "Aleatório", "Carreiras", "Hacker", "Dirigir", "Plano Pro", "Celular"],
    criadoEm: "2026-12-20",
    lancadoEm: "2026-12-20T18:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Livre (sem fim)",
    classificacao: "12+",
    finais: 0,
    caminho: "jogos/tudo-pode/index.html",
    capa: CAPA_TUDOPODE,
    novidades: "Versão 1.1: modo 3D com câmera atrás do personagem, comprar casa e imóveis, ter negócios, assaltar casas, ícones desenhados no lugar dos emojis e sons novos.",
    sinopse:
      "Uma cidade nova a cada vida, e você pode fazer qualquer coisa: trabalhar numa fundação de anomalias, hackear a live de um streamer, roubar o menu de trapaças da StarDEV, virar prefeito, ir à Lua ou só virar um pato.",
    descricao: [
      "TUDO PODE é um sandbox de mundo aberto que dá para jogar visto de cima ou em 3D, com a câmera atrás de você. Cada vida nova sorteia a cidade e o seu começo: herdeiro mimado, hacker iniciante, ex-agente da Fundação C.O.F.R.E., influencer falido e mais.",
      "São 32 lugares e 28 carreiras com minijogos próprios: contenção de anomalias, hacks de filme, cofre do banco, cozinha, pescaria, show, pênaltis, caça-fantasmas, voo de avião, missão à Lua e muito mais. Você anda, corre, dirige qualquer carro, foge da polícia, faz lives com chat ao vivo e assina leis malucas como prefeito.",
      "O dado do destino joga você em situações aleatórias a qualquer hora. Todos os nomes são inventados (StarDEV, LiveZão, Banco Cifrão), e todo hack é de mentirinha, igual filme."
    ],
    mecanicas: [
      "Cidade gerada ao acaso a cada vida nova, com gente, carros, dia e noite, chuva e neve",
      "32 lugares e 28 carreiras com promoções e minijogos diferentes",
      "Hackear a live de um streamer fictício (ele chora ao vivo) e a StarDEV, que libera o menu de trapaças",
      "Dirigir qualquer carro, polícia com até 5 estrelas, prisão com fuga pelo túnel",
      "Lives pela cidade com chat que reage ao que você faz",
      "Prefeito com leis: chuva de pizza, Dia do Pato, noite eterna e mais",
      "Dado do destino com 30 situações e 12 começos de vida",
      "Poções: gigante, mini, pato, fantasma, turbo e invisível",
      "Modo 3D: a mesma cidade com prédios, gente e carros em 3D e câmera que gira",
      "Comprar casas e prédios, decorar, dar festa, alugar e ser dono de negócios que rendem todo dia",
      "Assaltar casas: abrir a fechadura, pegar o que der sem fazer barulho e fugir"
    ],
    controles: [
      ["WASD / setas", "Andar (Shift corre) e dirigir"],
      ["E / Enter", "Ação: entrar, falar, pescar, jogar água"],
      ["F", "Entrar e sair do carro"],
      ["C / Tab", "Abrir o celular (dado do destino, mapa, trapaças)"],
      ["Espaço · H", "Freio de mão · buzina"],
      ["Arrastar a tela", "Girar a câmera no modo 3D (roda do mouse aproxima)"],
      ["Celular", "Analógico à esquerda, botões de ação, carro e celular à direita"]
    ],
    avisos: "Só para o plano Pro (ou Pro Max, que ganha o disco voador). Tem roubos, fugas da polícia e atropelos de desenho animado, sem sangue. Os hacks são minijogos de mentirinha e não ensinam nada de verdade. Todos os nomes de empresas, streamers e marcas são inventados.",
    tecnologia: [
      "Canvas 2D e three.js (WebGL) para o modo 3D",
      "Cidade, pessoas e carros desenhados por código, sem modelos prontos",
      "Ícones Material Symbols (licença Apache 2.0) no lugar dos emojis",
      "Sons gerados com Web Audio API",
      "Progresso salvo no aparelho"
    ]
  },
  {
    id: "losters",
    versao: "2.2.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-19",
    nome: "Losters: Perdido",
    genero: "RPG",
    subgenero: "RPG de batalhas por turno (estilo Undertale)",
    corGenero: "#ff8a3a",
    tags: ["RPG", "Pixel art", "História", "Escolhas", "Dragão", "Co-op online", "Celular"],
    criadoEm: "2026-12-19",
    lancadoEm: "2026-12-19T01:30:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Heitorcoser",
    duracao: "Várias horas (18 fases)",
    classificacao: "12+",
    finais: 3,
    caminho: "jogos/losters/index.html",
    capa: CAPA_LOSTERS,
    novidades: "Capítulo 2, Fase 4: A Luz da Aurora. Suba a Trilha do Farol no escuro com as seis almas e enfrente A Sombra.",
    sinopse:
      "Você se perde na floresta e cai num mundo debaixo da terra. Faça amigos, poupe (ou não) os monstros, encontre um dragão, enfrente o Mestre Encapuzado e descubra para onde você vai.",
    descricao: [
      "PERDIDO é um RPG em pixel art inspirado em Undertale e Deltarune. Nas batalhas você escolhe LUTAR, AGIR, ITEM ou POUPAR e depois desvia dos ataques com a sua ALMA.",
      "Suas escolhas mudam a história: a rota Pacifista, a Neutra e a Genocida têm diálogos e finais diferentes. Na DragonCity você escolhe um dragão parceiro (Preto, Branco ou Laranja), que evolui no vulcão, e Kai e Luna entram no seu grupo.",
      "São 18 fases: 14 no Capítulo 1 e 4 no Capítulo 2, que começa na Vila Aurora, na Antártica. Dá para jogar o Capítulo 2 pela tela CAPÍTULOS sem terminar o 1. Até 4 pessoas jogam juntas pela internet, do PC ou do celular."
    ],
    mecanicas: [
      "Batalhas no estilo Undertale: LUTAR, AGIR, ITEM e POUPAR, desviando com a ALMA",
      "3 rotas (Pacifista, Neutra e Genocida) que mudam diálogos e finais",
      "Dragão parceiro de 3 tipos que evolui, e grupo com Kai e Luna",
      "Mais de 10 chefes, 40 personagens e 45 músicas originais",
      "Puzzles, minijogos, cidades, festival, pesca e surfe",
      "Co-op online de 1 a 4 jogadores (sala com código); quanto mais gente, mais difícil",
      "Painel de missões com seta de objetivo e estrelas que salvam o jogo"
    ],
    controles: [
      ["Setas / WASD", "Andar, mover a ALMA e os menus"],
      ["Z / Enter", "Confirmar / falar"],
      ["X / Esc", "Cancelar / abrir o menu"],
      ["Celular", "Analógico (ou direcional) à esquerda, botões A e B à direita"],
      ["Seta para cima / segurar A", "Pular com a alma azul"]
    ],
    avisos: "Tem uma fase que critica o nazismo (sem violência gráfica) e uma rota Genocida. O co-op usa um servidor público gratuito (PeerJS) só para conectar os jogadores. Também tem versão para Android e Windows no GitHub do jogo (heitorcoser/losters).",
    tecnologia: [
      "Canvas 2D em pixel art, sem motor de jogo",
      "Músicas e sons gerados com Web Audio API",
      "Co-op por WebRTC com PeerJS",
      "Mesmo código da versão para Android e Windows"
    ]
  },
  {
    id: "lanterna-do-abismo",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-18",
    nome: "Lanterna do Abismo",
    genero: "Quebra-cabeça",
    subgenero: "Luz e espelhos no fundo do mar",
    corGenero: "#46f0ff",
    tags: ["Quebra-cabeça", "Fundo do mar", "Calmo", "Níveis", "Single-player", "Celular"],
    criadoEm: "2026-12-18",
    lancadoEm: "2026-12-18T06:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Níveis de 1–3 min",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/lanterna-do-abismo/index.html",
    capa: CAPA_LANTERNA,
    sinopse:
      "No fundo do mar, as criaturas dormem no escuro. Você é um peixinho-lanterna: gire as conchas-espelho, divida a luz com cristais, pinte com águas-vivas e acorde todo mundo com o menor número de toques.",
    descricao: [
      "Lanterna do Abismo é um quebra-cabeça calmo para o celular. A luz sai da lanterna do peixinho e anda em linha reta até bater em alguma coisa.",
      "Cada toque vira uma concha-espelho e muda o caminho da luz. Conchas com coral rosa estão presas. Algumas conchas nem estão no caminho, e pedras bloqueiam a luz.",
      "São 24 níveis em três capítulos. No Recife raso, só espelhos. Na Gruta de cristal, cristais deixam a luz passar e também a refletem, e ela vira duas. Na Fossa das cores, águas-vivas pintam a luz, e cada criatura só acorda com a cor do anel dela. Acordar o último nível conclui o jogo."
    ],
    mecanicas: [
      "24 níveis em 3 capítulos: Recife raso, Gruta de cristal e Fossa das cores",
      "Conchas-espelho que giram com um toque e conchas presas no coral",
      "Cristais que dividem a luz em duas",
      "Águas-vivas que pintam a luz de azul, rosa ou verde",
      "Até duas lanternas por nível e criaturas que pedem uma cor",
      "Meta de toques para 3 estrelas, botão de voltar e dica (com dica, até 2 estrelas)"
    ],
    controles: [
      ["Celular", "Toque numa concha ou cristal para girar"],
      ["Botão ↶ Voltar", "Desfaz o último toque"],
      ["Botão 💡 Dica", "Mostra uma peça para girar"],
      ["Z ou Backspace", "Voltar"],
      ["R", "Recomeçar"],
      ["Esc", "Níveis"]
    ],
    tecnologia: [
      "Canvas 2D com níveis gerados por sementes (cada nível é sempre igual)",
      "Cada nível é montado a partir da solução e checado por um resolvedor, então sempre tem saída",
      "Sons do mar e notas geradas com Web Audio API",
      "Um arquivo só, sem bibliotecas externas"
    ]
  },
  {
    id: "raio-certeiro",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-18",
    nome: "Raio certeiro",
    genero: "Arcade",
    subgenero: "Descer a tempestade (você é o raio)",
    corGenero: "#8ec9ff",
    tags: ["Arcade", "Tempestade", "Níveis", "Partidas rápidas", "Single-player", "Celular"],
    criadoEm: "2026-12-18",
    lancadoEm: "2026-12-18T03:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Níveis de 15–25 s",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/raio-certeiro/index.html",
    capa: CAPA_RAIO,
    sinopse:
      "Você é o raio. Desça a tempestade pegando faíscas, desvie de pássaros, balões, aviões e drones, e acerte o melhor alvo no chão: para-raios vale ×5 e, na Supercélula, o tornado vale ×10.",
    descricao: [
      "Raio certeiro é um arcade rápido para o celular. Você guia a ponta de um raio que cai do alto da tempestade até o chão, arrastando o dedo para os lados.",
      "A carga do raio cai o tempo todo. Faíscas amarelas e nuvens de chuva devolvem carga; pássaros, balões, aviões e drones tiram. Se a carga acabar, o raio apaga no meio do céu.",
      "No fim, o que você acertar multiplica a carga que sobrou: lago ×0,5, campo ×1, pedra ×1,5, árvore ×2, torre ×3 e para-raios ×5. São 8 níveis, da Chuvisco à Supercélula, onde um tornado passeia lá embaixo valendo ×10. Vencer a Supercélula conclui o jogo."
    ],
    mecanicas: [
      "8 níveis: Chuvisco, Pancada de verão, Rota dos aviões, Ventania, Noite de drones, Revoada, Frente fria e Supercélula",
      "Carga que cai com o tempo e volta com faíscas (com combo) e nuvens de chuva",
      "Galho: o raio se divide por um instante e pega faíscas de longe",
      "Pássaros, balões, aviões, drones que perseguem e faixas de vento",
      "Alvos no chão com multiplicadores, de lago ×0,5 a para-raios ×5",
      "Até 3 estrelas por nível e recorde salvo no aparelho"
    ],
    controles: [
      ["Celular", "Arraste o dedo em qualquer lugar da tela para guiar o raio"],
      ["Botão ⚡ Galho", "Divide o raio e pega faíscas perto"],
      ["A/D ou setas", "Guiar"],
      ["Espaço", "Galho"],
      ["Esc ou P", "Pausar"]
    ],
    tecnologia: [
      "Canvas 2D com níveis gerados por sementes (cada nível é sempre igual)",
      "Sons e trovões gerados com Web Audio API",
      "Um arquivo só, sem bibliotecas externas"
    ]
  },
  {
    id: "funil-faminto",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-17",
    nome: "Funil faminto",
    genero: "Arcade",
    subgenero: "Crescer engolindo (você é o tornado)",
    corGenero: "#ffd23f",
    tags: ["Arcade", "Tornado", "Visto de cima", "Partidas rápidas", "Single-player", "Celular"],
    criadoEm: "2026-12-17",
    lancadoEm: "2026-12-17T12:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude (Anthropic)",
    duracao: "Partidas de 1–3 min",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/funil-faminto/index.html",
    capa: CAPA_FUNIL,
    sinopse:
      "Você é o tornado. Engula galinhas, vacas, carros, casas e prédios para crescer de F0 até F5 antes que a tempestade perca força, e fuja das antenas azuis que acalmam o vento.",
    descricao: [
      "Funil faminto é um arcade rápido, visto de cima, feito para o celular. Você controla um redemoinho no meio do campo e só consegue engolir o que é menor que você. Cada coisa engolida faz o funil crescer e devolve força à tempestade.",
      "A força cai o tempo todo, e cai mais rápido quanto maior você fica. Por isso não dá para parar: é preciso achar a próxima fazenda, a estrada cheia de carros ou a cidade com prédios antes que o vento acabe.",
      "Coisas só um pouco maiores que você podem ser arrancadas: encoste e insista. As antenas azuis acalmam o vento e drenam sua força, até o F4, quando você fica grande o bastante para engolir elas também. Chegar ao F5, o Monstro do céu, conclui o jogo."
    ],
    mecanicas: [
      "Seis níveis de tornado, de F0 (Redemoinho) a F5 (Monstro do céu)",
      "Mais de 15 tipos de presa: grama, galinha, cerca, vaca, carro, árvore, trator, ônibus, casa, silo, celeiro, prédio e mais",
      "Arrancar coisas um pouco maiores insistindo em cima delas",
      "Antenas azuis que acalmam o vento; no F4 elas viram comida",
      "Força que cai com o tempo e volta a cada coisa engolida, com combos",
      "Mundo gerado na hora: campos, fazendas, florestas e cidades",
      "Recorde salvo no aparelho"
    ],
    controles: [
      ["Celular", "Arraste o dedo em qualquer lugar da tela para mover o funil"],
      ["Mouse", "Clique e arraste para mover"],
      ["WASD / setas", "Mover"],
      ["Esc ou P", "Pausar"]
    ],
    tecnologia: [
      "Canvas 2D com mundo dividido em pedaços gerados na hora por sementes",
      "Sons gerados com Web Audio API",
      "Um arquivo só, sem bibliotecas externas"
    ]
  },
  {
    // Mod de fã feito por Wantho. NÃO é um jogo original da Arcádia: está aqui só
    // para ser jogado e divulgado. A Arcádia fez só a página e os controles de toque.
    id: "odio-el-chocolate",
    versao: "1.0.2",
    atualizadoEm: "2026-12-09",
    novidades: "Menos travado: o jogo agora desenha numa resolução menor e tem um botão ⚙ de qualidade (Baixa, Média, Alta e Máxima). No celular começa em Baixa.",
    nome: "Odio el chocolate",
    genero: "Terror",
    subgenero: "Mod de Baldi's Basics",
    corGenero: "#e34487",
    tags: ["Mod", "Baldi's Basics", "Primeira pessoa", "3D", "Sustos", "Single-player", "Celular"],
    criadoEm: "2026-12-09",
    lancadoEm: "2026-12-09T02:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Wantho (mod de fã · não é da Arcádia)",
    duracao: "10–20 min",
    classificacao: "10+",
    finais: 1,
    caminho: "jogos/odio-el-chocolate/index.html",
    capa: CAPA_CHOCOLATE,
    sinopse:
      "Mod de fã de Baldi's Basics feito por Wantho, não pela Arcádia. Ache as 13 barras de chocolate pela escola e fuja antes que te peguem.",
    descricao: [
      "Atenção: este jogo NÃO é da Arcádia. Odio el chocolate (\"odeio chocolate\") é um mod de fã de Baldi's Basics criado por Wantho. Ele está aqui só para ser jogado e divulgado. Se gostar, siga a Wantho no itch.io (wantho.itch.io), onde está a versão original para Windows e Android.",
      "No modo principal você precisa achar 13 chocolates espalhados pela escola e depois achar a saída, sem deixar o stamina acabar e sem ser pego. O modo Low Cortisol é o mais fácil e é o recomendado para a primeira vez. Depois dá para tentar o modo Baltazar e o Triple Trouble, que é bem mais difícil.",
      "A versão que roda no navegador foi feita por fãs (odioelchocolate.net). A Arcádia só colocou o jogo aqui e adicionou os controles de toque para dar para jogar no celular."
    ],
    mecanicas: [
      "13 chocolates para achar e uma saída para encontrar",
      "Quatro modos: Main, Low Cortisol (mais fácil), Baltazar e Triple Trouble (difícil)",
      "Barra de stamina para correr e três espaços de item",
      "Inimigos que te perseguem pela escola, com sustos e sons altos"
    ],
    controles: [
      ["W A S D", "Andar"],
      ["Mouse", "Olhar (clique no jogo para prender o mouse)"],
      ["Clique", "Pegar chocolate / abrir porta"],
      ["Botão direito", "Usar item"],
      ["Rodinha", "Trocar de item"],
      ["Shift", "Correr"],
      ["Espaço", "Olhar para trás"],
      ["Esc", "Pausar"],
      ["⚙ (canto)", "Qualidade: se travar, deixe em Baixa"],
      ["Celular", "Joystick à esquerda, arraste para olhar, toque para pegar, botões à direita"]
    ],
    avisos: "Sustos, luzes piscando e sons altos. Na primeira vez o jogo baixa uns 45 MB. Não é um jogo da Arcádia: é um mod de fã feito por Wantho.",
    tecnologia: [
      "Feito por Wantho na Unity, como mod de Baldi's Basics (o jogo original é da Basically Games)",
      "Versão para navegador (Unity WebGL) feita por fãs, de odioelchocolate.net",
      "Controles de toque da Arcádia: o joystick, o arrastar e os botões viram teclado e mouse para o jogo"
    ]
  },
  {
    id: "labirinto-maluco",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-26",
    novidades: "Labirinto refeito: agora é um prédio de 10 andares fechados, com corredores largos e paredes até o teto. Buraco no chão derruba você para o andar de baixo, e dá para sabotar quem está no andar de cima mirando no teto (tecla Q), com minimapa mostrando quem está lá. Poderes novos: bomba-relógio, ponte, túnel e marreta; avisos quando alguém usa um poder em você.",
    nome: "Labirinto Maluco",
    genero: "Obby",
    subgenero: "Corrida em labirinto com poderes",
    corGenero: "#a855f7",
    tags: ["Obby", "Labirinto", "3D", "Multiplayer", "Online", "Bots", "Celular"],
    criadoEm: "2026-11-26",
    lancadoEm: "2026-11-26T00:00:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Corridas de 4–7 min",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/labirinto-maluco/index.html",
    capa: CAPA_LABIRINTO,
    sinopse:
      "Um prédio de 10 andares, e cada andar é um labirinto fechado sorteado na hora. Ache um elevador em cada andar (cada vez há menos) e chegue ao terraço primeiro, enquanto todo mundo usa poderes para abrir buracos, levantar muros e sabotar quem está no andar de cima.",
    descricao: [
      "Labirinto Maluco é uma corrida em 3D com câmera em terceira pessoa dentro de um prédio de 10 andares. Cada andar é um labirinto fechado, com corredores largos e paredes até o teto, gerado na hora. Os elevadores levam ao andar de cima: o 1º andar tem 10, o 2º tem 9… e o 10º tem um só, que leva ao terraço.",
      "Cada jogador escolhe uma classe com poderes que mudam o labirinto em tempo real: o Demolidor abre buracos e solta bombas-relógio, o Construtor tapa buracos, faz pontes, pilares, muralhas e túneis, o Feiticeiro do Obby transforma o chão em lava, gelo, plataformas que piscam e hélices, o Trapaceiro cria esteiras, molas e armadilhas e refaz os corredores, e o Velocista corre, pula duas vezes, enxerga o caminho e atravessa paredes.",
      "Um buraco no chão derruba quem estiver em cima para o andar de baixo. Com a tecla Q a mira passa para o andar de cima: o minimapa mostra quem está lá, e o poder cai bem em cima da cabeça de quem está na frente. Uma mola embaixo de um buraco no teto joga você para o andar de cima.",
      "Chegar ao terraço, e ir longe no prédio, dá pontos que desbloqueiam os outros poderes de cada classe, incluindo um ultimate. Dá para jogar com 3 a 11 bots ou online com até 12 pessoas (sala por código ou pública)."
    ],
    mecanicas: [
      "Prédio de 10 andares fechados, sorteados a cada partida, com corredores largos e paredes até o teto",
      "Elevadores: 10 no 1º andar, um a menos em cada andar, 1 no último (leva ao terraço)",
      "Buraco derruba para o andar de baixo; mola embaixo de um buraco no teto sobe um andar",
      "Mira no andar de cima (tecla Q) com minimapa mostrando quem está lá",
      "5 classes e 25 poderes: buraco, marreta, cratera, bomba-relógio, terremoto, tapar, pilar, ponte, muralha, túnel, lava, gelo, pisca-pisca, hélice, mar de lava, esteira, mola, remexer, armadilha, embaralhar, disparada, pulo duplo, radar, escudo e fantasma",
      "Obby: lava, gelo, esteira, mola, chão que pisca, chão rachado que cai, hélice e buracos",
      "Eventos malucos do prédio mexem nos andares altos sozinhos",
      "Mana com recarga e cristais; pontos ao chegar longe desbloqueiam poderes",
      "Bots que acham caminho, pulam obstáculos e sabotam quem está na frente ou no andar de cima",
      "Online até 12 jogadores (código ou sala pública) e controles de toque"
    ],
    controles: [
      ["WASD / setas", "Andar"],
      ["Espaço", "Pular"],
      ["Mouse", "Girar a câmera (clique para prender o mouse)"],
      ["1 a 5 / roda", "Escolher o poder"],
      ["Clique ou E", "Usar o poder no bloco mirado"],
      ["Q ou botão direito", "Mirar neste andar ou no andar de cima"],
      ["R", "Voltar ao começo do andar"],
      ["Esc", "Pausa"]
    ],
    tecnologia: [
      "Three.js com blocos instanciados; andares empilhados gerados por backtracking com caminhos extras, garantindo um caminho seguro até um elevador",
      "Física própria de personagem (colisão círculo × caixas, pulo, gelo, esteira, mola) e caminho dos bots por Dijkstra com pulos sobre perigo",
      "Online com PeerJS (WebRTC): o anfitrião decide o efeito de cada poder e manda a lista de mudanças para todos",
      "Sons gerados com Web Audio API"
    ]
  },
  {
    id: "zona-quente",
    versao: "1.2.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-26",
    novidades: "Multiplayer online: até 10 pessoas por sala (código ou sala pública), cada um escolhe o lado, com bots para completar; tiros, mortes, granadas, carros e placar sincronizados. Correção: árvores não nascem mais em cima da BR, das ruas e dos becos. Mapa refeito: as ruas e a BR agora aparecem e têm o leito nivelado no morro (antes ficavam escondidas debaixo da terra), morros com encosta mais suave, becos calçados e livres, casas com puxadinho, laje com mureta (dá para se proteger no telhado), porta, ferro de espera e caixa d'água. Miras de verdade: holográfica com ponto vermelho no M4 e alça e maça com pontos verdes nas outras armas.",
    nome: "Zona Quente",
    genero: "Tiro em primeira pessoa",
    subgenero: "FPS tático de domínio de pontos",
    corGenero: "#ef4444",
    tags: ["Tiro", "FPS", "3D", "Multiplayer", "Online", "Veículos", "Bots", "Celular"],
    criadoEm: "2026-11-23",
    lancadoEm: "2026-11-23T21:55:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Partidas de até 15 min",
    classificacao: "16+",
    finais: 2,
    caminho: "jogos/zona-quente/index.html",
    capa: CAPA_ZONA,
    sinopse:
      "Tiro em primeira pessoa na Serra Alta, um complexo fictício de três morros ligados pela rodovia BR-707. Três facções brigam entre si e a polícia (BOEPF, PCM e EXANTF) entra junta. Domine os pontos, economize munição (só a loja repõe) e abasteça o carro no posto.",
    descricao: [
      "Zona Quente é um FPS tático em 3D num mapa grande: o Morro do Jatobá, o Morro do Cajueiro e o Morro da Antena, com becos, escadarias, lajes, caixas d'água e fios, ligados pela BR-707, que tem trevo, posto de gasolina e o batalhão da polícia. Todos os nomes, lugares e grupos são inventados.",
      "São quatro lados: Bonde do Trovão, Tropa da Garça e Os Corvos (facções que brigam cada uma por si) e a Força Integrada da polícia, em que BOEPF (Batalhão Especial para Favelas), PCM (Polícia da Comunidade) e EXANTF (Exército Anti-Facção) lutam juntos, sem fogo amigo. O modo é Domínio: cada ponto dominado rende pontos; quem chegar a 1000 (ou estiver na frente em 15 minutos) vence.",
      "Os tiros são de verdade: a bala é um projétil com velocidade e gravidade, perde força com a distância, atravessa madeira, vidro e lataria fina, ricocheteia em ângulo rasante e não passa do blindado. Os sons de tiro são gravações reais de armas, com eco de longe e atraso do som pela distância, o zunido de bala passando perto, vidro estilhaçando e um som diferente para cada material atingido.",
      "Munição é limitada: para repor, passe numa loja de munição (de graça). Carros gastam gasolina e só enchem no posto da BR (também de graça). Há viaturas, picapes, carros comuns, um blindado à prova de fuzil e o helicóptero da polícia, que patrulha sozinho com um atirador na porta ou pode ser pilotado."
    ],
    mecanicas: [
      "9 armas: pistola, revólver, 2 submetralhadoras, AK-47, fuzil M4 (auto, rajada e semi), escopeta de bomba, fuzil de precisão com luneta e metralhadora",
      "Balística: queda da bala, perda de dano com a distância, penetração de materiais, ricochete e dano por região (cabeça, tronco, pernas)",
      "Recuo que você controla, espalhamento que aumenta correndo ou pulando, mira pela alça, respiração presa na luneta",
      "Colete e capacete, curativos, dano de queda, coronhada, inclinar pela quina (Q/E), agachar e correr com fôlego",
      "Granada de fragmentação (segure para cozinhar) e de fumaça, que corta a visão dos bots",
      "Munição limitada com reposição grátis nas lojas; gasolina limitada, abastecida de graça no posto",
      "Carros, picape, viatura, blindado e helicóptero com combustível, dano e atropelamento",
      "Bots que ouvem tiros, se assustam com bala passando, jogam granada e vão à loja quando a munição acaba",
      "Pontos de controle, renascer na base ou num ponto dominado, troca de equipamento, minimapa, mapa grande e placar",
      "Controles de toque no celular (deitado)",
      "Online até 10 jogadores (código ou sala pública): o anfitrião cuida dos bots, dos veículos e do placar"
    ],
    controles: [
      ["WASD", "Andar · Shift corre (e prende a respiração na luneta)"],
      ["Mouse", "Olhar · botão esquerdo atira · botão direito mira pela alça"],
      ["R / B", "Recarregar · trocar modo de disparo"],
      ["1 / 2 / roda", "Trocar de arma"],
      ["G / T", "Granada (segure para cozinhar) · fumaça"],
      ["C ou Ctrl / Espaço", "Agachar · pular"],
      ["Q / E", "Inclinar para espiar"],
      ["F", "Loja, pegar arma, entrar/sair do veículo · segure no posto para abastecer"],
      ["X / V", "Curativo · coronhada"],
      ["M / Tab / Esc", "Mapa · placar · pausa"],
      ["Veículo", "W/S acelera, A/D vira, Espaço freia · helicóptero: Espaço sobe, Ctrl desce, Q/E de lado"]
    ],
    tecnologia: [
      "Three.js com mapa gerado (terreno, casas, ruas, rodovia) e colisão por caixas em grade espacial",
      "Balas simuladas como projéteis com raycast contra o mundo, as pessoas (cabeça/tronco/pernas) e os veículos",
      "IA com percepção (campo de visão, fumaça, audição), caminhos por A* numa malha de navegação e estados de combate",
      "Áudio 3D com Web Audio API (HRTF, eco, abafamento e atraso pela velocidade do som) usando gravações reais com licença livre (CC0, CC-BY e domínio público; créditos no jogo)"
    ]
  },
  {
    id: "ladeira-abaixo",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-23",
    novidades: "Lançamento: corrida de carrinho de rolimã com física de verdade em 4 ladeiras, campeonato, oficina, contra o relógio com fantasma, 2 jogadores na tela e online até 6.",
    nome: "Ladeira Abaixo",
    genero: "Corrida",
    subgenero: "Carrinho de rolimã (física)",
    corGenero: "#f59e0b",
    tags: ["Corrida", "3D", "Física", "Multiplayer", "Online", "Local", "Celular", "Controle"],
    criadoEm: "2026-11-23",
    lancadoEm: "2026-11-23T20:56:42-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Corridas de ~1 min",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/ladeira-abaixo/index.html",
    capa: CAPA_LADEIRA,
    sinopse:
      "Corrida de carrinho de rolimã ladeira abaixo, sem motor: quem empurra é a gravidade. Abaixe o corpo para cortar o vento, pegue o vácuo de quem vai na frente e freie com o pé antes da curva. Quatro ladeiras brasileiras, campeonato, oficina, 2 jogadores e online.",
    descricao: [
      "Ladeira Abaixo é uma corrida de rolimã em 3D com física calculada de verdade. A força que te leva é o peso na rampa; contra ela estão o atrito dos rolamentos (maior no paralelepípedo) e o ar, que cresce com o quadrado da velocidade. Abaixado, você tem menos área contra o vento e chega a uns 60 km/h numa ladeira de 10%.",
      "Atrás de outro carrinho o ar já está \"aberto\" e você ganha velocidade (vácuo). Nas curvas, o que segura são as rodinhas: se a velocidade passar do que a aderência aguenta para aquele raio, o carrinho escorrega para fora e vai parar no fardo de feno, ou capota.",
      "São 4 ladeiras: a Ladeira da Matriz (cidade histórica de paralelepípedo), a Rua das Bandeirinhas (festa junina no fim de tarde), a Estrada Velha da Serra (curvas fechadas e neblina) e o Morro do Mirante (a mais rápida, com vista do mar).",
      "Modos: campeonato contra 5 rivais com pontos e moedas, corrida rápida, contra o relógio com o fantasma do seu recorde, 2 jogadores na mesma tela e online até 6 jogadores (sala por código ou pública, com bots para completar). Na oficina do Seu Quinzinho dá para trocar rolamentos, carenagem, direção, freio e a pintura."
    ],
    mecanicas: [
      "Física real: gravidade na rampa, atrito de rolamento, arrasto do ar (½·ρ·CdA·v²) e aderência nas curvas",
      "Abaixar para cortar o vento, frear com o pé e empurrar com os pés quando está devagar",
      "Vácuo atrás de outro carrinho e largada com empurrão no \"JÁ!\" (dá para queimar a largada)",
      "4 ladeiras com cidade, festa junina, serra e mirante; paralelepípedo trepida e segura menos",
      "Campeonato com pontos, moedas e oficina (rolamentos, carenagem, direção, freio e pintura)",
      "Contra o relógio com fantasma do recorde",
      "2 jogadores com tela dividida e online até 6 (código ou sala pública, bots completam)",
      "Controles de toque no celular e suporte a controle (gamepad)"
    ],
    controles: [
      ["A D / ← →", "Virar"],
      ["W, ↑ ou Shift", "Abaixar (menos vento) · parado: empurrar com os pés"],
      ["S, ↓ ou Espaço", "Frear com o pé"],
      ["Esc", "Pausar"],
      ["2 jogadores", "J1: A D, W, S · J2: ← →, ↑, ↓"],
      ["Controle", "Analógico vira, A ou RT abaixa, B ou LT freia"]
    ],
    tecnologia: [
      "Three.js com ladeiras geradas de segmentos (curvatura e inclinação), público e cenários instanciados",
      "Física em coordenadas da pista a 60 passos por segundo, com IA que calcula a velocidade segura de cada curva (v = √(μ·g/curvatura))",
      "Online com PeerJS (WebRTC): cada jogador simula o próprio carrinho e o anfitrião repassa o estado e simula os bots",
      "Rodas, vento e sons gerados com Web Audio API"
    ]
  },
  {
    id: "laboratorio-dos-elementos",
    versao: "2.3.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-19",
    novidades: "Versão 2.3: pressão, explosão e vácuo. Recipiente fechado guarda a pressão (ligue 🎈 Pressão: vermelho é alta, azul é vácuo); água fervendo ou gelo seco num frasco tampado estoura o vidro, explosões mandam uma onda de choque que empurra tudo, e com vácuo a água ferve fria até congelar. Ferramentas 💨 Ar comprimido e 🕳️ Vácuo, bomba de vácuo, compressor e lata de alumínio que amassa sozinha. 5 experimentos e 3 desafios novos. Versão 2.2: corantes alimentícios (7 cores, na aba Casa) que tingem água, soluções, peróxido e detergente sem mudar a química; a espuma da pasta de dente de elefante sai colorida e dois corantes se misturam (azul + amarelo = verde). Novo experimento e novo desafio de espuma colorida. Versão 2.1: no celular os avisos ficam pequenos, um de cada vez, embaixo da caixa; o roteiro abre recolhido e a caixa ficou maior. Versão 2.0: gráficos HD (o fogo e o metal em brasa iluminam em volta, líquidos com profundidade e superfície, sólidos com relevo, gases e fumaça macios, clarão nas explosões), 40 desafios com dica e cena pronta, caderno de descobertas que guarda toda reação que você já viu, títulos de Estagiário a Prêmio Nobel, desfazer (Ctrl+Z), 4 cenas salvas, materiais recentes, sons novos (fogo estalando, borbulhar, explosão) e tela de celular mais limpa. Corrigido: o gás que nasce de um líquido (como o hidrogênio da eletrólise) não sai mais congelado a −253 °C.",
    nome: "Laboratório dos Elementos",
    genero: "Simulação",
    subgenero: "Sandbox de química (educativo)",
    corGenero: "#14b8a6",
    tags: ["Ciência", "Química", "Educativo", "Sandbox", "Simulação", "Celular"],
    criadoEm: "2026-11-22",
    lancadoEm: "2026-11-22T19:36:22-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Livre",
    classificacao: "Livre",
    finais: 0,
    caminho: "jogos/laboratorio-dos-elementos/index.html",
    capa: CAPA_LAB,
    sinopse:
      "Uma caixa de areia de química com a tabela periódica inteira. Coloque elementos, misture, aqueça, dê faísca e veja as reações com a equação certa, o calor e os produtos. Meça o pH, colete amostras e veja o que aconteceria no corpo humano. Dados da PubChem (NIH).",
    descricao: [
      "Laboratório dos Elementos é um sandbox de química para estudar brincando. A caixa simula cada grãozinho com temperatura própria: os materiais derretem, fervem e congelam nos pontos reais de fusão e ebulição, afundam ou boiam pela densidade e trocam calor conforme a condutividade térmica de verdade.",
      "Os 118 elementos têm ficha completa (massa, configuração eletrônica, eletronegatividade, energia de ionização, estados de oxidação, dureza, calor específico e mais), baixada da PubChem. 95 deles dá para colocar na caixa; os outros só existem em poucos átomos e ficam só com a ficha.",
      "As reações seguem as regras que se aprende na escola e na faculdade: série de reatividade dos metais, regras de solubilidade (com a equação iônica do precipitado), ácido + base, combustão com temperatura de ignição, óxidos com água, halogênios, termite, alto-forno, eletrólise, ligas e amálgamas. São mais de 1.200 combinações calculadas, e o combinador mostra a equação, o ΔH e as condições de qualquer par.",
      "Com a ferramenta de coleta você enche um copo com o que está na caixa e simula beber, comer ou inalar: o laboratório estima a dose por quilo de peso e mostra quais órgãos seriam afetados e com que gravidade, citando a fonte (ATSDR/CDC, NIH, Manual MSD). É uma simulação educativa, não orientação médica, e não mostra doses letais."
    ],
    mecanicas: [
      "Pressão e vácuo: recipiente fechado estoura, explosão manda onda de choque, água ferve fria no vácuo e lata amassa sozinha",
      "Corantes alimentícios em 7 cores: tingem líquidos e a espuma, e se misturam",
      "44 desafios em 8 temas (fogo, metais, ácidos, eletricidade, extremos, cozinha…), com dica e cena pronta",
      "Caderno de descobertas: toda reação vista fica guardada para sempre, com títulos de Estagiário a Prêmio Nobel",
      "Gráficos HD: brilho do fogo e do metal incandescente, líquidos com profundidade, sólidos com relevo e clarão nas explosões",
      "Desfazer (Ctrl+Z) e 4 cenas salvas no aparelho",
      "Tabela periódica completa com fichas dos 118 elementos (dados PubChem/NIH)",
      "Abas de gases, líquidos e sólidos que mudam com a temperatura ambiente",
      "Mais de 140 compostos e soluções de 27 cátions com 13 ânions (pH calculado)",
      "Mais de 1.200 reações com equação, ΔH e condições",
      "Ferramentas: aquecer, resfriar, definir °C, faísca e corrente, ímã, martelo, fita de pH, Geiger e coleta de amostra",
      "Atmosfera de ar, oxigênio puro, nitrogênio ou vácuo",
      "Modo simulador: roteiros guiados, bancada com quantidades, sondas com gráfico e caderno de laboratório",
      "Combustíveis e pirotecnia: gasolina e seu vapor, gás de cozinha, fósforo (risca na lixa), pólvora, pavio, madeira e papel",
      "Aba Casa: detergente, sabão, água sanitária, vinagre, limão, óleo, leite, vela, palha de aço e outros produtos do dia a dia",
      "Faíscas que voam e acendem gases, álcool, pó de metal e espuma de hidrogênio; arco elétrico e aquecimento por corrente",
      "Reagentes de laboratório: peróxido de hidrogênio, permanganato, água destilada e da torneira, indicadores (fenolftaleína, repolho roxo), lugol e amido",
      "Mais de 45 experimentos prontos com roteiro (vapor de gasolina, riscar fósforo, rastilho de pólvora, vazamento de gás, curva de aquecimento, temperatura de ignição…)",
      "Simulação no organismo humano por ingestão ou inalação, com órgãos afetados e fontes",
      "Física fina sem efeitos prontos: gás dissolvido (lei de Henry), nucleação em superfícies ásperas, bolhas que grudam e se soltam pela tensão superficial, espuma com detergente",
      "Objetos soltos que boiam ou afundam pelo empuxo e giram pelo torque das bolhas: milho dançante, Mentos, rolha, gelo, pipoca que estoura a 180 °C",
      "Microscópio: as moléculas de cada ponto montadas pela fórmula, com a explicação do fenômeno e os números da simulação",
      "Alimentos por composição: misture, sove e asse; o amido gelatiniza, a proteína coagula, a levedura fermenta, o açúcar carameliza e a casca doura (Maillard), cada um na temperatura real. Ficha com calorias",
      "Dos elementos à comida: Haber-Bosch, fotossíntese de algas (luz, CO₂ e nitrogênio), formose (açúcar sem planta) e gordura por esterificação",
      "Ácidos orgânicos (fórmico, oxálico, lático, tartárico, málico, cítrico, ascórbico, benzoico, salicílico) e testes de alimentos (Benedict, biureto, Sudan III, lugol)",
      "Calor latente de vaporização, convecção nos líquidos e no ar, agitador magnético e luz"
    ],
    controles: [
      ["Mouse / dedo", "Arrastar na caixa usa a ferramenta escolhida"],
      ["🔬 Microscópio", "Passar ou tocar num ponto para ver as moléculas"],
      ["🥄 Mexer / sovar", "Misturar ingredientes, sovar a massa, bater claras"],
      ["Espaço", "Pausar e continuar"],
      ["Ctrl+Z / ↶", "Desfazer"],
      ["🏆 Desafios", "Ver desafios, descobertas e seu título"],
      ["Esc", "Fechar janelas"]
    ],
    tecnologia: [
      "Autômato celular em Canvas 2D com temperatura, estado físico e condução de calor por célula",
      "Física fina por célula: gás dissolvido, volume de cada bolha e objetos rígidos com empuxo, arrasto e torque",
      "Motor de regras químicas gerado a partir de tabelas (reatividade, solubilidade, ignição, redução)",
      "Dados dos elementos da PubChem (NIH); toxicologia resumida de ATSDR/CDC, NIH e Manual MSD",
      "Sons gerados com Web Audio API (ruído filtrado para o fogo e as explosões)",
      "Brilho (bloom) feito com uma camada de luz reduzida e ampliada, sem filtros pesados",
      "Cenas salvas comprimidas com CompressionStream (gzip) no localStorage"
    ]
  },
  {
    id: "gol-de-placa",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-22",
    novidades: "Lançamento: futebol 5 contra 5 com amistoso, Copa Arcádia com pênaltis, 2 jogadores no mesmo computador e online 1 contra 1.",
    nome: "Gol de Placa",
    genero: "Esporte",
    subgenero: "Futebol arcade",
    corGenero: "#22c55e",
    tags: ["Futebol", "Esporte", "2D", "Multiplayer", "Online", "Local", "Celular", "Controle"],
    criadoEm: "2026-11-22",
    lancadoEm: "2026-11-22T18:50:11-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Partidas de 2–6 min",
    classificacao: "Livre",
    finais: 3,
    caminho: "jogos/gol-de-placa/index.html",
    capa: CAPA_GOL,
    sinopse:
      "Futebol arcade 5 contra 5 visto de cima. Chute para onde o jogador está olhando: um toque é um passe, segurar o botão é uma bomba. Jogue contra o computador, na Copa Arcádia, com um amigo no mesmo computador ou online.",
    descricao: [
      "Gol de Placa é um futebol arcade com 5 jogadores de cada lado (4 na linha e o goleiro). Você controla o jogador mais perto da bola e troca quando quiser.",
      "O chute é um botão só: a bola vai para onde o jogador está olhando. Um toque rápido é um passe leve; segurando o botão a barra enche e o chute sai mais forte. Sem a bola, o mesmo botão dá um carrinho. Dá para correr mais segurando Shift, até cansar.",
      "São 8 times fictícios, cada um com ataque, defesa e velocidade: Tubarões do Litoral, Onças da Serra, Galos do Sertão, Lobos do Pampa, Tucanos da Mata, Abelhas FC, Dragões do Vale e Botos Cor-de-Rosa. Os goleiros mergulham, espalmam e agarram; tem lateral, escanteio, tiro de meta, intervalo e comemoração de gol.",
      "Modos: Amistoso contra o computador (três dificuldades), Copa Arcádia (8 times em mata-mata, com disputa de pênaltis no empate), 2 jogadores no mesmo computador (teclado ou dois controles) e Online 1 contra 1, com código de sala ou sala pública."
    ],
    mecanicas: [
      "Um botão de chute: toque = passe leve, segurar = chute forte, sempre para onde o jogador olha",
      "Carrinho sem a bola, corrida com fôlego e troca de jogador",
      "Goleiros que mergulham, espalmam e agarram",
      "Lateral, escanteio, tiro de meta, intervalo e comemoração de gol",
      "Copa Arcádia em mata-mata com disputa de pênaltis",
      "2 jogadores no mesmo computador e online 1 contra 1 (sala com código ou pública)",
      "8 times com ataque, defesa e velocidade diferentes",
      "Controles de toque no celular e suporte a controle (gamepad)"
    ],
    controles: [
      ["W A S D / setas", "Mover"],
      ["K, J ou Espaço", "Chutar para onde olha (toque = passe, segurar = forte) · sem bola: carrinho"],
      ["Q", "Trocar de jogador"],
      ["Shift", "Correr"],
      ["Esc", "Pausar"],
      ["2 jogadores", "P1: WASD, G chuta, F troca · P2: setas, ponto chuta, vírgula troca"],
      ["Controle", "A ou B chuta, X troca, RT corre"]
    ],
    tecnologia: [
      "Canvas 2D com câmera que segue a bola, bola com altura, quique, traves e rede",
      "Inteligência dos jogadores por posição (formação, pressão, cobertura e apoio)",
      "Online com PeerJS (WebRTC): o anfitrião simula a partida e o convidado manda os comandos",
      "Apito, chutes e torcida gerados com Web Audio API"
    ]
  },
  {
    id: "baia-neon",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-21",
    novidades: "Lançamento: cidade litorânea em 3D, carros com derrapagem, polícia de 1 a 5 estrelas, 5 trabalhos, táxi, corrida, flamingos e rádio.",
    nome: "Baía Neon",
    genero: "Ação",
    subgenero: "Mundo aberto (direção e perseguição)",
    corGenero: "#ff4fa3",
    corDestaque: "#ff9f45",
    tags: ["Mundo aberto", "3D", "Carros", "Perseguição", "Missões", "Rádio", "Progresso salvo", "Celular"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T23:20:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Livre (missões de 2–6 min)",
    classificacao: "12+",
    finais: 2,
    caminho: "jogos/baia-neon/index.html",
    capa: CAPA_BAIA,
    sinopse:
      "Uma cidade litorânea inteira ao pôr do sol: dirija qualquer carro, faça trabalhos para a Rê, vença a corrida da orla, fuja da polícia e prepare o grande golpe do porto.",
    descricao: [
      "Baía Neon é um mundo aberto em 3D numa cidade inventada à beira-mar. Tem o Centro de prédios de vidro, a Vila Pastel de prédios coloridos, a avenida da Orla com coqueiros e calçadão, o Píer com roda-gigante e o Porto Velho cheio de contêineres. O dia passa e, à noite, as janelas, os postes e os letreiros de neon acendem.",
      "Você anda pela cidade e pega qualquer carro: os estacionados ou os do trânsito, puxando o motorista. Os carros têm física própria, com derrapagem no freio de mão, batidas, fumaça e até explosão. Cada um tem rádio, com três estações de música gerada na hora: synthwave, bossa e funk.",
      "Atropelar, roubar carro na frente da polícia ou bater numa viatura rende estrelas de procurado. Com mais estrelas vêm mais viaturas e, a partir de 3, um helicóptero com holofote. Para escapar, suma da vista deles até as estrelas apagarem, ou passe na oficina de pintura. Se a polícia te cercar parado, você é preso. Os trabalhos da Rê (entrega, táxi, corrida de rua e fuga) levam ao Grande Golpe, a missão final. Há ainda 12 flamingos dourados escondidos."
    ],
    mecanicas: [
      "Cidade aberta com 6 bairros, praia, mar, píer com roda-gigante e porto",
      "6 carros diferentes (compacto, esportivo, SUV, táxi, viatura e carro-forte) com derrapagem, dano e explosão",
      "Trânsito que segue as ruas e para atrás dos outros; pedestres que andam, fogem e podem ser atropelados",
      "Nível de procurado de 1 a 5 estrelas, com viaturas que perseguem e helicóptero",
      "5 trabalhos com história, corridas de táxi com gorjeta e corrida de rua contra 3 pilotos",
      "12 flamingos dourados colecionáveis",
      "Ciclo de dia e noite com janelas acesas, postes, letreiros de neon e brilho",
      "Rádio com 3 estações de música gerada na hora",
      "Radar giratório, celular com mapa da cidade e progresso salvo",
      "Controles de toque no celular (joystick, acelerador e freio de mão)"
    ],
    controles: [
      ["W A S D / setas", "Andar e dirigir"],
      ["Shift", "Correr (a pé)"],
      ["F", "Entrar e sair do carro"],
      ["Espaço", "Freio de mão (no carro) / pular (a pé)"],
      ["R / H", "Trocar a rádio / buzina"],
      ["Tab", "Celular: mapa e trabalhos"],
      ["Arrastar o mouse", "Girar a câmera"]
    ],
    avisos: "Tem perseguições policiais, batidas e atropelamentos sem sangue. Inspirado nos jogos de mundo aberto, mas a cidade, os personagens e as marcas são todos inventados.",
    tecnologia: [
      "Three.js r160 (WebGL) com prédios mesclados por material, texturas de janela desenhadas por código e pós-processamento de brilho (bloom) no computador",
      "Física de carro própria (aderência lateral, freio de mão, colisões com prédios, postes e outros carros)",
      "IA de trânsito, de polícia e de corrida por um grafo das ruas",
      "Motor, pneus, sirene, efeitos e três rádios gerados na hora com Web Audio API"
    ]
  },
  {
    id: "defesa-da-feira",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-21",
    novidades: "Lançamento: 3 mapas, 7 barracas com 3 níveis, 10 tipos de bicho com chefes, habilidades e modo infinito.",
    nome: "Defesa da Feira",
    genero: "Estratégia",
    subgenero: "Tower Defense",
    corGenero: "#f59e0b",
    tags: ["Tower defense", "Estratégia", "2D", "Single-player", "Rejogável", "Humor", "Celular", "Brasil"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T22:15:04-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Mapas de 12–25 min",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/defesa-da-feira/index.html",
    capa: CAPA_FEIRA,
    sinopse:
      "Domingo de feira e os bichos querem o seu pastel. Monte barracas de pastel, caldo de cana, pipoca, estilingue, ventilador e rojão no caminho das formigas, baratas, pombos, ratos e caramujos, e não deixe nenhum chegar.",
    descricao: [
      "Defesa da Feira é um tower defense: os bichos andam por um caminho até a barraca de pastel e você monta barracas da feira em volta para derrubá-los antes que cheguem. Cada bicho que chega leva fregueses; sem fregueses, a feira fecha.",
      "São 7 barracas, cada uma com 3 níveis: a Pastelaria atira pastéis, o Caldo de Cana deixa os bichos lentos, o Pipoqueiro estoura pipoca em volta, o Estilingue derruba voadores de longe, o Ventilador sopra os bichos de volta, o Fogueteiro solta rojões que explodem em área e o Caixa rende moedas a cada onda. Dá para escolher a mira de cada barraca (primeiro, último, mais forte ou mais perto).",
      "Os bichos variam: formigas rápidas, baratas com casco, pombos e moscas que voam por cima do caminho, ratos fortes, baratas-mães que soltam filhotes e caramujos que se curam. A cada 5 ondas vem um chefe: o Ratão do Esgoto, o Pombo-Rei (que chama reforços) e, no fim, o Rei Barata.",
      "São 3 mapas (Feira da Rua, Praça da Matriz e Mercadão), com estrelas pelos fregueses que sobraram e um modo infinito para ver até onde você aguenta. No aperto, use a Promoção Relâmpago (todos os bichos param) ou a Vassourada."
    ],
    mecanicas: [
      "7 barracas com 3 níveis e mira configurável",
      "10 tipos de bicho: rápidos, com casco, voadores, que se curam e que se dividem",
      "Chefes a cada 5 ondas, que chamam reforços",
      "Voadores cortam caminho por cima do mapa: nem toda barraca alcança",
      "Habilidades: Promoção Relâmpago e Vassourada",
      "Começar a onda mais cedo dá moedas de bônus",
      "3 mapas com estrelas e modo infinito com recorde",
      "Velocidade 1x, 2x e 3x",
      "Celular: em pé o mapa gira para caber; deitado a loja fica do lado"
    ],
    controles: [
      ["Clique / toque", "Montar e escolher barraca"],
      ["1 a 7", "Escolher barraca da loja"],
      ["Espaço", "Começar a onda"],
      ["U / S", "Melhorar / vender a barraca escolhida"],
      ["Q / W", "Promoção / Vassourada"],
      ["F", "Velocidade"],
      ["P ou Esc", "Pausar"]
    ],
    tecnologia: [
      "Canvas 2D com mapa em grade, caminhos por pontos e tiros que perseguem o alvo",
      "Ondas geradas por semente: a mesma onda é sempre igual",
      "No celular em pé o mapa gira 90° e emojis e textos continuam em pé",
      "Efeitos sonoros gerados com Web Audio API"
    ]
  },
  {
    id: "roleta-de-chefoes",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-21",
    novidades: "Superchefão final sorteado numa roleta dourada (6 superchefões de 3 fases), 16 chefões novos (28 no total), esquiva perfeita, especial, combo, 4 poderes novos e versão para celular com mira automática.",
    nome: "Roleta de Chefões",
    genero: "Ação",
    subgenero: "Boss Rush roguelite",
    corGenero: "#ff4d5e",
    tags: ["Chefões", "Roguelite", "2D", "Bullet hell", "Single-player", "Rejogável", "Humor", "Celular"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T21:00:09-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Runs de 8–14 min",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/roleta-de-chefoes/index.html",
    capa: CAPA_ROLETA,
    sinopse:
      "Uma roleta gigante sorteia 6 chefões entre 28 e, no fim, uma roleta dourada sorteia o superchefão final: o Rei das Maldições em forma ancestral, o Boitatá, o Noob Supremo e outros. Escolha um poder depois de cada luta e tente sair vivo.",
    descricao: [
      "Roleta de Chefões é um boss rush: só tem luta contra chefões, uma atrás da outra. A cada rodada uma roleta gira e sorteia quem você vai enfrentar, então nenhuma partida é igual à outra.",
      "São 28 chefões, cada um com ataques e falas próprias e uma segunda fase: do Noob Lendário e da Vovó do Chinelo ao Polvo DJ, à Abelha Rainha, ao Saci Pererê (com redemoinhos que perseguem você), ao Boi-Bumbá, ao Kraken de Piscina (que apaga sua tela com tinta), à Coruja Hipnotizadora (que inverte seus controles), ao Astronauta Perdido (com poços de gravidade) e ao Caixa Eletrônico Possuído.",
      "Depois do sexto chefão gira a roleta dourada e sai o superchefão final, com três fases: Rei das Maldições em Forma Ancestral (domínio com mil lâminas), Boitatá (serpente de fogo que deixa rastro em chamas), Noob Supremo (comandos de admin como /kill, /clone e /nuke), Sol de Meio-Dia de Janeiro, Máquina do Fim versão Ômega e a Bisavó do Chinelo de Ouro.",
      "Esquive em cima de um ataque para fazer uma esquiva perfeita: o tempo desacelera e enche o especial, que limpa a tela e atordoa o chefe. Entre as lutas você escolhe 1 de 3 poderes entre 18, e no celular a mira e o tiro são automáticos."
    ],
    mecanicas: [
      "28 chefões com padrões de ataque próprios e segunda fase",
      "Roleta dourada no fim sorteia 1 de 6 superchefões com 3 fases",
      "Esquiva perfeita: desvie em cima do ataque para desacelerar o tempo",
      "Especial que limpa os tiros da tela e atordoa o chefe",
      "Combo de acertos que aumenta o dano até +60%",
      "Efeitos no chão e no jogador: mel, gelo, fogo, tornado, poço de gravidade, controles invertidos e escuridão",
      "18 poderes em três raridades para montar sua build",
      "Ataques avisados: cortes e lasers piscam antes de machucar, áreas mostram onde vão cair",
      "Galeria de chefões descobertos, recorde de chefões, tempo e combo",
      "Três dificuldades: Tranquilo, Normal e Pesadelo",
      "Celular: câmera que segue você, joystick, mira e tiro automáticos e botões de esquiva e especial"
    ],
    controles: [
      ["W A S D / setas", "Andar"],
      ["Mouse", "Mirar"],
      ["Clique (segurar)", "Atirar"],
      ["Espaço / Shift / botão direito", "Esquivar"],
      ["Q", "Especial"],
      ["Esc", "Pausar"],
      ["Celular", "Dedo esquerdo anda, mira e tiro automáticos, botões de esquiva e especial"]
    ],
    avisos: "Muitos tiros e flashes na tela durante as lutas.",
    tecnologia: [
      "Canvas 2D com arena, partículas, tremida de tela e câmera lenta na esquiva perfeita",
      "Ataques dos chefões escritos como roteiros com funções geradoras do JavaScript",
      "Câmera que segue o jogador e afasta na roleta para caber em telas pequenas",
      "Música que acelera a cada fase e efeitos sonoros gerados com Web Audio API"
    ]
  },
  {
    id: "madang",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-21",
    novidades: "Salas públicas: o botão 🌍 Sala pública coloca você numa partida online sem precisar de código.",
    nome: "MADANG! Festival dos Jogos Coreanos",
    genero: "Party Game",
    subgenero: "Party Royale (brincadeiras tradicionais coreanas)",
    corGenero: "#e11d48",
    corDestaque: "#f5b301",
    tags: ["Multijogador online", "Até 50 jogadores", "Bots", "2D", "Eliminação", "Cultura coreana", "Celular"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T17:25:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Festivais de 6–8 min",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/madang/index.html",
    capa: CAPA_MADANG,
    sinopse:
      "Noite de festival no madang, o pátio da vila. Até 50 jogadores, entre pessoas e bots, enfrentam 6 brincadeiras tradicionais da Coreia, e a cada uma o tambor buk tira uma parte. Só um vence a Batalha de Piões.",
    descricao: [
      "MADANG! é um party royale com brincadeiras que existem de verdade e passam de geração em geração na Coreia. Numa sala online cabem até 50 pessoas, e os bots completam as vagas. O apresentador é o Dokkaebi, figura do folclore coreano, que comanda o festival ao som do tambor buk.",
      "Na Flor de Mugunghwa (무궁화 꽃이 피었습니다) você anda enquanto o pegador canta de costas e congela quando ele vira. No Jegichagi (제기차기) mantém a peteca coreana no ar chutando na hora certa. No Tuho (투호) arremessa flechas dentro de um jarro. No Cabo de Guerra (줄다리기) dois times puxam no ritmo do grito “Yeongcha!”. No Ddakjichigi (딱지치기) os duelos são para virar o quadradinho de papel dobrado do adversário.",
      "Quem sobrevive chega à grande final, a Batalha de Piões (팽이치기), brincadeira de inverno jogada no gelo: cada finalista é um pião, a chicotada dá mais giro e um tranco, e vence o último que continuar girando."
    ],
    mecanicas: [
      "6 brincadeiras tradicionais coreanas, cada uma com um jeito diferente de jogar: congelar, ritmo, mira, força em time, duelo e física",
      "Até 50 jogadores na mesma sala, misturando pessoas e bots com nível de habilidade próprio",
      "Canto de verdade do 무궁화 꽃이 피었습니다, sílaba por sílaba, com o pegador que vira de surpresa",
      "Cabo de guerra em dois times com bônus de puxão no ritmo do “영차!” (Yeongcha)",
      "Duelos de ddakji em pares, com barra de força",
      "Final com piões no gelo: giro que acaba, chicotadas e choques",
      "Quem sai continua assistindo; pódio e ranking no fim",
      "Controles de toque no celular, com joystick e botão de ação"
    ],
    controles: [
      ["W A S D / setas", "Andar"],
      ["Espaço", "Ação da brincadeira (chutar, arremessar, puxar, bater, chicote)"],
      ["Espaço (fora)", "Assistir outro jogador"],
      ["🔊", "Som e música / só efeitos / mudo"]
    ],
    avisos: "Partidas online usam um servidor público gratuito (PeerJS) só para conectar os jogadores.",
    tecnologia: [
      "Canvas 2D com pátio de festival, lanternas, plateia em roupas típicas, partículas e textos em Hangul (fonte Black Han Sans)",
      "Multijogador P2P por WebRTC (PeerJS): o anfitrião simula o festival e envia um estado compacto 15 vezes por segundo",
      "IA de bots diferente para cada brincadeira",
      "Trilha com tambores buk e janggu e melodia pentatônica, tudo gerado na hora com Web Audio API"
    ]
  },
  {
    id: "sete-noites",
    versao: "1.0.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-21",
    novidades: "Lançamento: vale congelado em 3D, calor e fome, criação, pesca, lobos, nevascas e dois finais.",
    nome: "Sete Noites na Neve",
    genero: "Sobrevivência",
    subgenero: "Sobrevivência no frio",
    corGenero: "#7cc4ff",
    corDestaque: "#ff9a3c",
    tags: ["Um jogador", "3D", "Criação", "Dia e noite", "Clima", "Progresso salvo", "Celular"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T16:50:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "20–30 min (salva a cada amanhecer)",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/sete-noites/index.html",
    capa: CAPA_NEVE,
    sinopse:
      "Seu avião caiu num vale congelado e o resgate só chega depois de sete noites. Mantenha o fogo aceso, não passe fome e não deixe os lobos chegarem perto.",
    descricao: [
      "Sete Noites na Neve é um jogo de sobrevivência no frio em 3D. Você acorda ao lado do avião caído, com uma caixa de suprimentos e um vale inteiro coberto de neve: floresta de pinheiros, um lago congelado e um morro com uma bandeira lá no alto.",
      "Quatro barras mandam em tudo: vida, calor, fome e energia. De dia o frio é suportável; à noite ele corta, e nas nevascas congela em segundos. Junte gravetos, pedras e madeira para criar machado, fogueira, tocha, vara de pesca, armadilha, abrigo e casaco de pele. Pesque nos buracos do gelo, cace coelhos e asse tudo no fogo, porque comida crua faz mal.",
      "Quando escurece, os lobos saem. Eles rondam no escuro, têm medo de fogo e fogem de golpes, mas atacam quem fica sozinho no frio ou dorme sem uma fogueira por perto. São dois finais: aguentar as sete noites até o helicóptero chegar, ou montar uma fogueira de sinal no alto do morro e acendê-la à noite para ser visto antes."
    ],
    mecanicas: [
      "Calor, fome, vida e energia: perto do fogo e do abrigo você esquenta, longe deles o frio vence",
      "Ciclo de dia e noite de 4 minutos e nevascas que deixam tudo muito mais frio",
      "Recursos no mapa: árvores, pedras, gravetos, arbustos com frutinhas, lago congelado e caixas do avião",
      "8 criações: machado, fogueira, tocha, vara de pesca, armadilha, abrigo, casaco de pele e fogueira de sinal",
      "Fogueiras gastam lenha, cozinham peixe e carne e afastam os lobos",
      "Lobos que rondam, atacam quem está desprotegido e fogem do fogo, da tocha e dos golpes",
      "Dormir no abrigo faz a noite passar rápido, mas sem fogo você acorda congelando",
      "Bússola com o avião, o lago, o morro, a fogueira e o abrigo",
      "Progresso salvo a cada amanhecer e dois finais"
    ],
    controles: [
      ["W A S D / setas", "Andar (Shift corre)"],
      ["Arrastar o mouse / roda", "Girar e aproximar a câmera"],
      ["E (segure)", "Pegar, cortar, quebrar, pescar, pôr lenha, assar, dormir"],
      ["C", "Criar"],
      ["Q", "Comer"],
      ["F", "Acender ou apagar a tocha"],
      ["Espaço / clique", "Golpe (espanta lobos)"]
    ],
    avisos: "Tem lobos e sustos leves à noite. Jogue com som: o vento e os uivos avisam o perigo.",
    tecnologia: [
      "Three.js r160 (WebGL) com terreno gerado por código, pinheiros instanciados, sombras, neve em partículas e céu que muda com a hora",
      "Fogueiras e tochas com luz própria que tremula",
      "Lobos com estados (rondar, atacar, fugir) que reagem ao fogo",
      "Vento, fogo, uivos e efeitos gerados na hora com Web Audio API"
    ]
  },
  {
    id: "roube-um-emoji",
    versao: "1.1.0", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-11-21",
    novidades: "Salas públicas: o botão 🌍 Sala pública coloca você numa partida online sem precisar de código.",
    nome: "Roube um Emoji",
    genero: "Tycoon",
    subgenero: "Coleção e roubo",
    corGenero: "#ffc53d",
    corDestaque: "#ff5fa2",
    tags: ["Multijogador online", "Até 8 jogadores", "Bots", "3D", "Coleção", "Roubo", "Progresso salvo"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T15:34:00-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Sem fim (progresso salvo)",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/roube-um-emoji/index.html",
    capa: CAPA_EMOJI,
    sinopse:
      "Os emojis desfilam num tapete vermelho. Compre os que puder, leve para a sua base, junte dinheiro a cada segundo e roube os mais raros das bases dos rivais, antes que eles roubem os seus.",
    descricao: [
      "Roube um Emoji é um tycoon 3D de coleção e roubo para até 8 bases, entre pessoas e bots. No meio do mapa, um tapete vermelho traz um desfile sem fim de emojis: da Banana Fofoqueira de $25 ao Moai Misterioso de $25 milhões. Chegue perto de um, aperte E e ele anda sozinho até um pedestal da sua base.",
      "Cada emoji rende dinheiro por segundo, que se acumula no cofre dourado da base. Pise no cofre para coletar e compre emojis cada vez mais caros. São 30 emojis em 6 raridades (Comum, Raro, Épico, Lendário, Mítico e Secreto) e mutações de Ouro, Diamante e Arco-íris que multiplicam preço e renda. De vez em quando cai uma Chuva de Sorte e os raros aparecem 4 vezes mais.",
      "A base só tem 10 pedestais, então o atalho é roubar: entre na base de um rival, segure E num emoji e corra para casa com ele. Quem leva um tapa larga o roubo na hora, e o emoji volta para o pedestal. Para se proteger, aperte o botão vermelho da sua base: lasers fecham a entrada por 40 segundos. Junte 1 milhão para virar milionário."
    ],
    mecanicas: [
      "Desfile contínuo de emojis com preço, raridade e renda por segundo em cada etiqueta",
      "30 emojis em 6 raridades e 3 mutações (Ouro ×2, Diamante ×4, Arco-íris ×8)",
      "Base com 10 pedestais, cofre que acumula a renda e venda pela metade do preço",
      "Roubo segurando E: o ladrão carrega o emoji e corre de volta para casa",
      "Tapa que empurra, deixa tonto e faz o ladrão largar o roubo",
      "Trava de laser por 40 segundos que impede rivais de entrar na base",
      "Chuva de Sorte com raros 4× mais frequentes e desfile mais rápido",
      "Bots com nível próprio que compram, vendem, coletam, roubam, trancam e defendem",
      "Salas online com código de 4 letras (até 8 bases) e progresso salvo no modo com bots"
    ],
    controles: [
      ["W A S D / setas", "Andar"],
      ["Arrastar o mouse / roda", "Girar e aproximar a câmera"],
      ["E", "Comprar e trancar a base"],
      ["Segurar E", "Roubar (base de rival) ou vender (sua base)"],
      ["Espaço / clique", "Tapa"],
      ["🔊", "Som e música / só efeitos / mudo"]
    ],
    avisos: "Partidas online usam um servidor público gratuito (PeerJS) só para conectar os jogadores.",
    tecnologia: [
      "Three.js r160 (WebGL) com sombras, céu em degradê, partículas e emojis desenhados em texturas",
      "Multijogador P2P por WebRTC (PeerJS): o anfitrião simula tudo e envia um estado compacto 15 vezes por segundo, e os outros interpolam",
      "Bots com rotas pelos corredores entre as bases e decisões de compra, roubo e defesa",
      "Música e efeitos sonoros gerados na hora com Web Audio API"
    ]
  },
  {
    id: "detetive",
    versao: "1.3.0", // a mesma do arquivo do jogo (const VERSAO)
    atualizadoEm: "2026-11-21",
    novidades: "Salas públicas: o botão 🌍 Sala pública coloca você numa partida online sem precisar de código.",
    nome: "Detetive",
    genero: "Dedução Social",
    subgenero: "Ladrões, detetives e clones",
    corGenero: "#60a5fa",
    tags: ["Multijogador online", "Até 30 jogadores", "Bots", "2D", "Papéis secretos", "Disfarces", "Investigação"],
    criadoEm: "2026-11-21",
    lancadoEm: "2026-11-21T12:10:00-03:00",
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Partidas de 3–5 min",
    classificacao: "Livre",
    finais: 2,
    caminho: "jogos/detetive/index.html",
    capa: CAPA_DETETIVE,
    sinopse:
      "Noite no Shopping Estrela. Ladrões roubam as lojas, detetives seguem pegadas e farejam pistas, ajudantes vigiam as câmeras. O detalhe: cada um pode estar com o rosto e o nome de outra pessoa.",
    descricao: [
      "Detetive é um jogo de dedução social para até 30 pessoas ou bots. Cada um recebe um papel secreto: Ladrão, Detetive ou Ajudante. Os ladrões precisam levar os objetos de valor das lojas antes do tempo acabar. Os detetives precisam descobrir quem eles são e prendê-los.",
      "O truque são os clones. Cada pessoa nasce com o próprio visual ou com o visual de outra pessoa, sempre com o nome e o rosto juntos, e o mesmo visual pode aparecer em dois corpos ao mesmo tempo. Então pode ter duas “Ana” andando pelo shopping, e só uma delas é a de verdade (ou nenhuma). Na metade da partida tem troca de turno e todo mundo muda de disfarce.",
      "De fora de uma loja não dá para ver quem está lá dentro: só quem está na mesma loja ou quem olha as câmeras na Sala de Segurança. Os ladrões podem colocar a câmera de uma loja em loop, ou causar um apagão que desliga as luzes e as câmeras. Os detetives veem pegadas frescas dos ladrões e podem farejar quem roubou há pouco, mas cada prisão errada custa um distintivo. Os ajudantes fazem tarefas, consertam vitrines e câmeras e alimentam o quadro de pistas."
    ],
    mecanicas: [
      "Três papéis secretos com habilidades próprias: Ladrão, Detetive e Ajudante",
      "Disfarces com clones: você pode parecer outra pessoa, e o mesmo visual pode estar em até dois corpos",
      "Troca de turno no meio da partida: todos mudam de disfarce",
      "Visão por ambiente: dentro das lojas só vê quem está lá ou quem está nas câmeras",
      "Câmeras ao vivo das 10 lojas na Sala de Segurança, com gravações que viram pistas",
      "Ladrão burla câmeras (loop) e causa apagões; ajudantes consertam e religam a luz",
      "Detetive vê pegadas que aparecem com alguns segundos de atraso, fareja e prende (2 distintivos)",
      "Quadro de pistas compartilhado e selo ✅ para inocentados",
      "Salas online com código de 4 letras (até 30 pessoas) e bots que investigam, roubam e vigiam"
    ],
    controles: [
      ["W A S D / setas", "Andar"],
      ["Segurar Espaço", "Ação: roubar, prender, tarefa, câmeras, burlar ou consertar câmera"],
      ["Q", "Habilidade: apagão (Ladrão) ou farejar (Detetive)"],
      ["Espaço (preso)", "Assistir outro jogador"]
    ],
    avisos: "Partidas online usam um servidor público gratuito (PeerJS) só para conectar os jogadores.",
    tecnologia: [
      "Canvas 2D com shopping desenhado por código, minimapa e painel de câmeras ao vivo",
      "Multijogador P2P por WebRTC (PeerJS): o anfitrião simula e manda para cada jogador só o que ele pode ver (papéis e posições escondidas não vão pela rede)",
      "Bots com rotas entre lojas, que roubam quando ninguém vê, seguem pegadas e fazem turnos nas câmeras",
      "Música de suspense e efeitos gerados com Web Audio API"
    ]
  },
  {
    id: "gongo",
    versao: "1.3.0", // a mesma do arquivo do jogo (const VERSAO)
    atualizadoEm: "2026-11-21",
    novidades: "Salas públicas: o botão 🌍 Sala pública coloca você numa partida online sem precisar de código.",
    nome: "GONGO! O Show das 6 Provas",
    genero: "Party Game",
    subgenero: "Party Royale (show de eliminação)",
    corGenero: "#ff3d7f",
    tags: ["Multijogador online", "Até 50 jogadores", "Bots", "2D", "Eliminação", "Game show", "Quiz"],
    criadoEm: "2026-11-20",
    lancadoEm: "2026-11-20T20:32:20-03:00", // o selo "Novo" some 2 dias depois
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Temporadas de 7–9 min",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/gongo/index.html",
    capa: CAPA_GONGO,
    sinopse:
      "Um game show apresentado por um robô. Até 50 competidores, entre pessoas e bots, encaram 6 provas totalmente diferentes, e a cada uma o Gongo elimina uma parte. Só um sai campeão.",
    descricao: [
      "GONGO! é um party royale: um programa de auditório em que até 50 competidores entram no estúdio e só um sai com o troféu. O apresentador é o Gongo, um robô sem paciência que toca o gongo a cada eliminação. Numa sala online cabem até 50 pessoas, e os bots completam as vagas.",
      "São seis provas seguidas, cada uma com uma mecânica diferente. Na Corda de Laser você pula no tempo certo. No Quiz Corre-Corre você corre para a resposta certa antes que o chão das erradas suma. Na Bomba-Relógio você precisa se livrar da bomba encostando em alguém. No Piso da Memória você decora símbolos e corre para o piso certo. No Sumô no Gelo você empurra os outros para fora de uma arena que encolhe.",
      "Quem sobrevive chega à grande final, a Guerra de Tinta: cada finalista pinta o chão com a sua cor e quem tiver mais chão no fim vence o show. Foi eliminado? Você continua assistindo a temporada e entra de novo na próxima."
    ],
    mecanicas: [
      "6 provas com mecânicas diferentes: timing, conhecimento, batata-quente, memória, física no gelo e território",
      "Até 50 competidores na mesma sala, misturando pessoas e bots",
      "Bots com nível de habilidade próprio: erram o pulo, chutam respostas, esquecem símbolos e escorregam no gelo",
      "Cada prova elimina uma parte do grupo; se todo mundo errar ao mesmo tempo, o Gongo dá uma segunda chance",
      "Quiz com 70 perguntas de conhecimentos gerais e pegadinhas",
      "Quem é eliminado assiste o resto da temporada, alternando entre os competidores",
      "Pódio, ranking completo e nova temporada na hora",
      "Controles de toque no celular, com joystick e botão de ação"
    ],
    controles: [
      ["W A S D / setas", "Andar"],
      ["Espaço", "Ação da prova (pular, arrancar, investir, bomba de tinta)"],
      ["Espaço (eliminado)", "Assistir outro competidor"],
      ["🔊", "Som e música / só efeitos / mudo"]
    ],
    avisos: "Partidas online usam um servidor público gratuito (PeerJS) só para conectar os jogadores.",
    tecnologia: [
      "Canvas 2D com câmera que acompanha o jogador, plateia animada, luzes de estúdio, partículas e tremida de tela",
      "Multijogador P2P por WebRTC (PeerJS): o anfitrião simula a partida e envia um estado compacto 15 vezes por segundo, e os outros interpolam",
      "IA de bots diferente para cada prova",
      "Música e efeitos sonoros gerados na hora com Web Audio API"
    ]
  },
  {
    id: "arena-dos-desejos",
    versao: "1.2.0", // a mesma do arquivo do jogo (const VERSAO)
    atualizadoEm: "2026-11-21",
    novidades: "Salas públicas: o botão 🌍 Sala pública coloca você numa partida online sem precisar de código.",
    nome: "Arena dos Desejos",
    genero: "Party Game",
    subgenero: "Sandbox de Palavras",
    corGenero: "#f59e0b",
    tags: ["Multijogador online", "Bots", "2D", "Caos", "Texto", "Arena", "Easter eggs"],
    criadoEm: "2026-11-19",
    lancadoEm: "2026-11-19T22:18:58-03:00",
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "Partidas de 4 min",
    classificacao: "Livre",
    finais: 1,
    caminho: "jogos/arena-dos-desejos/index.html",
    capa: CAPA_DESEJOS,
    sinopse:
      "Todo mundo nasce numa arena. A cada rodada, alguém vira o Gênio e escreve um pedido. O jogo entende as palavras-chave e faz acontecer: vire borboleta, ataque 5 tubarões, o chão é lava…",
    descricao: [
      "Arena dos Desejos é um party game de caos em que as regras são escritas pelos próprios jogadores. Você e outros jogadores (ou bots, se não tiver ninguém) lutam numa arena, e a cada rodada uma pessoa é sorteada para fazer um pedido ao Gênio.",
      "O pedido é um texto livre. O jogo procura palavras-marca (vire, ataque, chova, invoque, exploda, congele…), coisas (mais de 130: borboleta, dragão, pizza, bomba, tornado…), alvos (eu, todos, os outros, o nome de alguém), números e tempos (5 dragões, 10 segundos, para sempre). Junta tudo e o desejo acontece na hora.",
      "\"Vire borboleta\" te transforma numa borboleta. \"Vire borboleta 10 segundos\" faz isso só por 10 segundos. \"Ataque borboletas\" solta um enxame em cima dos outros. Dá para combinar: \"vire dragão e chova pizza\". Derrube os outros para ganhar pontos; quem tiver mais no fim dos 4 minutos vence.",
      "E tem segredo: 139 easter eggs escondidos. Escreva o nome de um certo esqueleto preguiçoso, grite um golpe de anime famoso ou cite um meme, e algo único acontece: o tempo para, um caminhão te manda para outro mundo, começa uma rodada de batatinha frita 1, 2, 3… O dicionário mostra só pistas dos que você ainda não achou."
    ],
    mecanicas: [
      "Interpretador de pedidos em português: entende verbos, plurais, diminutivos, números escritos e acentos",
      "27 palavras-marca e mais de 130 coisas, cada uma com tamanho, velocidade, vida, força e poderes próprios",
      "Transformações mudam seu ataque: dragão cospe fogo, galinha joga ovo, zumbi transforma quem morde, bomba explode",
      "Eventos globais: chão de lava com ilhas seguras, escuridão, terremoto, chuva de coisas",
      "O texto fica colorido enquanto você digita, mostrando quais palavras o Gênio reconheceu",
      "Salas online com código de 4 letras (até 8 pessoas) ou partida solo com bots que também fazem pedidos",
      "Controles de toque no celular, com mira automática",
      "139 easter eggs escondidos (Undertale, animes, games, memes, filmes e TV brasileira), cada um com um efeito único e um contador de descobertas no dicionário"
    ],
    controles: [
      ["W A S D", "Andar"],
      ["Mouse", "Mirar"],
      ["Clique / Espaço", "Atacar"],
      ["Enter", "Escrever o pedido (na sua vez)"],
      ["📖 Palavras", "Abrir o dicionário do Gênio"]
    ],
    avisos: "Partidas online usam um servidor público gratuito (PeerJS) só para conectar os jogadores.",
    tecnologia: [
      "Canvas 2D com emojis como sprites, partículas e câmera que segue o jogador",
      "Interpretador de linguagem natural feito à mão (sem IA externa): tokenização, normalização de acentos e plurais",
      "Multijogador P2P por WebRTC (PeerJS): o anfitrião simula a partida e envia o estado 20 vezes por segundo",
      "Sons gerados com Web Audio API"
    ]
  },
  {
    id: "a-casa-que-lembra",
    versao: "1.0.0", // a mesma do arquivo do jogo (const VERSAO)
    atualizadoEm: "2026-11-21",
    nome: "A Casa Que Lembra",
    genero: "Terror",
    subgenero: "Terror Psicológico",
    tags: ["Primeira pessoa", "3D", "Exploração", "Narrativo", "Sobrevivência", "Single-player"],
    criadoEm: "2026-11-19",
    lancadoEm: "2026-11-19T20:58:38-03:00",
    criadoPor: "Claude Opus 5.5 (Anthropic)",
    duracao: "15–25 min",
    classificacao: "16+",
    finais: 2,
    caminho: "jogos/a-casa-que-lembra/index.html",
    capa: CAPA_CASA,
    corDestaque: "#d99c5c",
    sinopse:
      "Vinte anos depois, você volta à casa onde sua irmã mais nova desapareceu. Para ir embora, precisa encontrar as cinco memórias dela, mas a casa não quer que você lembre.",
    descricao: [
      "A Casa Que Lembra é um terror psicológico curto, narrativo e em primeira pessoa. Você explora uma casa de família abandonada com uma lanterna de bateria fraca, atrás de cinco objetos ligados a Clara, sua irmã caçula.",
      "A cada memória recuperada a casa muda. Os quadros viram de cabeça para baixo, frases aparecem escritas nas paredes, as luzes morrem e os móveis deixam de respeitar a gravidade. E tem o manequim: ele só se move quando você não está olhando, ou quando está escuro demais para enxergá-lo. Só que encará-lo também corrói a sua sanidade.",
      "O medo não vem de monstros. Vem da dúvida: o que aconteceu com Clara, e quanto do que você lembra é verdade? Existem dois finais."
    ],
    mecanicas: [
      "Um manequim que só se move quando não é visto, ou quando está no escuro",
      "Sanidade que cai no escuro e quando você encara a criatura, e volta perto das luzes",
      "Lanterna com bateria limitada que falha quando está fraca",
      "Cinco memórias com textos que vão revelando a história",
      "A casa se transforma a cada memória encontrada",
      "Áudio 100% procedural: batimentos, sussurros, rangidos e uma caixinha de música desafinada",
      "Dois finais, decididos por uma escolha"
    ],
    controles: [
      ["W A S D", "Andar"],
      ["Mouse", "Olhar"],
      ["Shift", "Correr"],
      ["F", "Ligar/desligar a lanterna"],
      ["E", "Interagir / pegar"],
      ["Esc", "Pausar"]
    ],
    avisos: "Luzes piscando, sustos, sons altos e temas de luto e saúde mental. Jogue de fone.",
    tecnologia: [
      "Three.js r160 (WebGL) com pós-processamento próprio: grão, aberração cromática e distorção",
      "Modelo 3D do manequim: Xbot (exemplos oficiais do three.js / Mixamo), carregado da internet",
      "Sons gerados em tempo real com Web Audio API, com reverb por convolução",
      "Texturas pintadas por código (papel de parede, assoalho, retratos)"
    ]
  }
];
