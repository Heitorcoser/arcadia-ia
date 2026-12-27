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

window.ARCADIA_VERSAO = "1.65.1";

window.JOGOS = [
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
    versao: "1.1.1", // a mesma do arquivo do jogo (window.VERSAO_JOGO)
    atualizadoEm: "2026-12-27",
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
    novidades: "Versão 1.1.1: minijogo da senha mais claro (números mudam de cor) e cores certas no jogo da memória. Versão 1.1: modo 3D com câmera atrás do personagem, comprar casa e imóveis, ter negócios, assaltar casas, ícones desenhados no lugar dos emojis e sons novos.",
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
