/* =========================================================================
   TUDO PODE · ícones desenhados (fonte Material Symbols) no lugar de emojis
   - todo emoji que aparecer nas telas vira um ícone de verdade (ou some)
   - no canvas, TP.glifo desenha o mesmo ícone
   ========================================================================= */
'use strict';
(function () {
const MAPA = {"🛸": "shield", "⭐": "star", "🍕": "local_pizza", "🚗": "directions_car", "🦆": "raven", "💻": "laptop_mac", "😈": "skull", "🎮": "sports_esports", "📺": "live_tv", "👽": "rocket", "🚨": "siren", "😇": "favorite", "🚀": "rocket_launch", "💰": "payments", "🎲": "casino", "😭": "sentiment_very_dissatisfied", "⚡": "bolt", "☄️": "explosion", "🎤": "mic", "🧪": "science", "👻": "domino_mask", "🚔": "local_police", "💎": "diamond", "🦹": "person_alert", "🔥": "local_fire_department", "🛋️": "chair", "🏃": "directions_run", "🏦": "account_balance", "🍔": "lunch_dining", "⚽": "sports_soccer", "🚕": "local_taxi", "🐾": "pets", "📱": "smartphone", "🪖": "sports_motorsports", "💃": "nightlife", "💥": "brightness_alert", "🐛": "bug_report", "🎣": "phishing", "🏛️": "account_balance", "🏎️": "sports_motorsports", "🏆": "trophy", "⏱": "timer", "💼": "work", "🔒": "lock", "✅": "check_circle", "🕊️": "flutter_dash", "🎁": "redeem", "🎉": "celebration", "🔴": "circle", "🤝": "handshake", "🐉": "pets", "🧾": "receipt_long", "💸": "money_off", "🚒": "fire_truck", "🎬": "movie", "🐟": "set_meal", "🦖": "pets", "🎯": "target", "🎩": "styler", "🧢": "styler", "🤠": "styler", "💬": "chat", "🍅": "nutrition", "🐈": "pets", "💪": "fitness_center", "🚓": "local_police", "✈️": "flight", "🌕": "bedtime", "🚪": "door_open", "🔑": "key", "🗺️": "map", "👕": "apparel", "💾": "save", "👑": "crown", "🎀": "styler", "🧸": "toys", "🧑‍🤝‍🧑": "group", "😴": "bedtime", "🧀": "nutrition", "🤖": "smart_toy", "🪨": "landslide", "🚘": "directions_car", "🙋": "pan_tool", "🌀": "cyclone", "🏁": "sports_score", "🐷": "savings", "📜": "gavel", "☀️": "sunny", "🏋️": "fitness_center", "🖼️": "image", "🎢": "attractions", "🟢": "circle", "📡": "satellite_alt", "🥕": "grass", "🕳️": "construction", "💡": "lightbulb", "❌": "close", "🤳": "photo_camera", "😱": "sentiment_stressed", "🔓": "lock_open", "🌅": "wb_twilight", "💀": "skull", "👀": "visibility", "🐶": "sound_detection_dog_barking", "🧳": "luggage", "🙅": "block", "🪆": "toys", "👵": "elderly_woman", "🚫": "block", "🎭": "theater_comedy", "🐀": "pest_control_rodent", "🐦": "flutter_dash", "📚": "menu_book", "🐸": "cruelty_free", "📦": "package_2", "💵": "payments", "🎙️": "podcasts", "👾": "pest_control", "🚦": "traffic", "🧱": "brick", "⚗️": "science", "🗳️": "how_to_vote", "✏️": "edit", "🗿": "person", "✨": "auto_awesome", "🦮": "sound_detection_dog_barking", "🧤": "sports_handball", "🌧️": "rainy", "🧺": "shopping_basket", "🥔": "egg", "🟡": "circle", "⚫": "circle", "🏥": "local_hospital", "🏫": "school", "🧑‍🔧": "engineering", "🏙️": "location_city", "👋": "waving_hand", "✕": "close", "🐜": "pest_control", "🫥": "visibility_off", "✋": "pan_tool", "⚙️": "settings", "📍": "location_on", "🛻": "local_shipping", "🦴": "pets", "🔊": "volume_up", "🔇": "volume_off", "🔄": "refresh", "👍": "thumb_up", "👛": "wallet", "🧑": "person", "💜": "favorite", "😂": "mood", "🤑": "paid", "🎸": "music_note", "🍖": "kebab_dining", "🕰️": "history", "👨‍🍳": "skillet", "🍮": "cake", "🏴‍☠️": "flag", "🗑️": "delete", "🙈": "visibility_off", "🧙": "auto_fix_high", "🎶": "music_note", "👮": "local_police", "🛵": "moped", "👟": "steps", "🏠": "home", "🥱": "battery_1_bar", "📁": "folder", "→": "arrow_forward", "🕹️": "stadia_controller", "🚧": "construction", "🛢️": "propane_tank", "💔": "heart_broken", "🥬": "eco", "🩺": "stethoscope", "😵‍💫": "cyclone", "💉": "vaccines", "🐁": "pest_control_rodent", "🦠": "coronavirus", "🛰️": "satellite_alt", "🧑‍🚀": "rocket_launch", "📋": "assignment", "🎈": "celebration", "🧊": "ac_unit", "⬆️": "arrow_upward", "⬅️": "arrow_back", "➡️": "arrow_forward", "⬇️": "arrow_downward", "⬛": "square", "🕯️": "candle", "📰": "newspaper", "🌦️": "partly_cloudy_day", "🛒": "shopping_cart", "🍌": "nutrition", "🍉": "nutrition", "🎡": "attractions", "🍭": "icecream", "🛏️": "bed", "🛎️": "concierge", "🪞": "face_retouching_natural", "🪐": "public", "🔐": "lock", "❤️": "favorite", "🎵": "music_note", "🪙": "toll", "👁️": "visibility", "📣": "campaign", "🎪": "festival", "↩️": "undo", "♾️": "all_inclusive", "🕶️": "eyeglasses", "🥹": "sentiment_satisfied", "⏳": "hourglass_top", "🌟": "star", "⏹️": "stop_circle", "👨‍🚀": "rocket_launch", "📵": "phone_disabled", "🚚": "local_shipping", "🛍️": "shopping_bag", "🙄": "sentiment_neutral", "🔘": "radio_button_checked", "🤷": "help", "😳": "sentiment_stressed", "🍽️": "restaurant", "🌿": "eco", "🍝": "ramen_dining", "🤸": "sports_gymnastics", "👐": "back_hand", "🦸": "shield_person", "🥳": "celebration", "🪑": "chair_alt", "😅": "sentiment_satisfied", "🏅": "military_tech", "🎓": "school", "😮‍💨": "air", "🤫": "do_not_disturb_on", "😵": "sick", "💦": "water_drop", "📼": "videocam", "🪲": "bug_report", "🐞": "bug_report", "💣": "destruction", "🧨": "destruction", "🍞": "bakery_dining", "🥩": "kebab_dining", "🍳": "egg_alt", "🥓": "kebab_dining", "🧅": "nutrition", "😋": "mood", "👩‍🍳": "skillet", "🫓": "bakery_dining", "🥫": "liquor", "🍄": "nature", "🫒": "nutrition", "🫑": "nutrition", "🍍": "nutrition", "🤧": "sick", "🥵": "thermostat", "🐝": "emoji_nature", "🦷": "dentistry", "🧑‍🚒": "fire_truck", "🧫": "biotech", "🧬": "genetics", "💊": "pill", "📄": "description", "📑": "file_copy", "📎": "attach_file", "🖊️": "ink_pen", "🗂️": "folder_copy", "📌": "push_pin", "📅": "calendar_month", "🌳": "park", "🌙": "bedtime", "❄️": "ac_unit", "🚙": "directions_car", "🚐": "airport_shuttle", "🐱": "pets", "🐰": "cruelty_free", "🦫": "pets", "🐧": "flutter_dash", "🦜": "flutter_dash", "🐢": "pets", "🐕": "sound_detection_dog_barking", "🐩": "sound_detection_dog_barking", "🐿️": "pest_control_rodent", "🤜": "front_hand", "🤛": "back_hand", "🛫": "flight_takeoff", "⛈️": "thunderstorm", "🦅": "flutter_dash", "🏝️": "beach_access", "🏜️": "landscape", "🗼": "location_city", "🌋": "volcano", "🏰": "castle", "🥅": "sports_soccer", "🧑‍🏫": "school", "📸": "photo_camera", "🧭": "explore", "↖️": "north_west", "↗️": "north_east", "⏺️": "radio_button_checked", "↙️": "south_west", "↘️": "south_east", "🎃": "skull", "🕵️": "policy", "🥤": "local_drink", "🍬": "icecream", "🥢": "restaurant", "🩷": "favorite", "💙": "favorite", "💛": "favorite", "🌽": "grass", "🍆": "nutrition", "🐌": "pest_control", "🏨": "hotel", "👗": "checkroom", "🌑": "dark_mode", "🔬": "biotech", "🌌": "auto_awesome", "🌠": "auto_awesome", "🟠": "circle", "🔵": "circle", "🟣": "circle", "⚪": "circle", "🟤": "circle", "🧠": "psychology", "⌫": "backspace", "👆": "touch_app", "❓": "help", "🍪": "cookie", "👤": "person", "🌵": "nature", "📟": "microwave", "⚠️": "warning", "🔉": "volume_down", "🔈": "volume_mute", "←": "arrow_back", "👩": "face_3", "👴": "elderly", "🧔": "face_6", "👩‍🦱": "face_4", "🧑‍🦰": "face_5", "🐠": "set_meal", "🐡": "set_meal", "👢": "steps", "🦐": "set_meal", "🐙": "set_meal", "🦑": "set_meal", "❗": "priority_high", "⛏️": "hardware", "👮‍♂️": "visibility", "✚": "add", "⬢": "hexagon", "♠": "playing_cards", "♥": "favorite", "🛡️": "shield", "🛁": "bathtub", "🙃": "sentiment_neutral", "😤": "sentiment_extremely_dissatisfied", "🕺": "nightlife", "★": "star"};
const COR = {
  local_pizza: '#f59e0b', lunch_dining: '#f97316', bakery_dining: '#d6a35c', kebab_dining: '#c2410c', egg: '#fde68a', egg_alt: '#fde68a', nutrition: '#ef4444', eco: '#22c55e', grass: '#f97316', icecream: '#f472b6', cookie: '#b45309', cake: '#fbbf24', ramen_dining: '#fbbf24', set_meal: '#38bdf8', liquor: '#dc2626', nature: '#a16207', restaurant: '#e5e7eb', skillet: '#9ca3af',
  pets: '#d97706', sound_detection_dog_barking: '#b45309', cruelty_free: '#e5e7eb', flutter_dash: '#93c5fd', raven: '#facc15', pest_control_rodent: '#9ca3af', pest_control: '#84cc16', bug_report: '#84cc16', emoji_nature: '#facc15', coronavirus: '#a3e635', owl: '#a16207',
  payments: '#4ade80', paid: '#4ade80', toll: '#fbbf24', savings: '#f9a8d4', money_off: '#f87171', diamond: '#67e8f9', redeem: '#f472b6', wallet: '#a16207',
  local_police: '#60a5fa', siren: '#f87171', emergency_home: '#f87171', gavel: '#fbbf24', policy: '#60a5fa', person_alert: '#f87171', lock: '#fbbf24', lock_open: '#4ade80', key: '#fbbf24',
  local_fire_department: '#f97316', fire_truck: '#ef4444', destruction: '#f97316', brightness_alert: '#facc15', explosion: '#fb923c', warning: '#facc15',
  star: '#facc15', trophy: '#facc15', military_tech: '#facc15', crown: '#facc15', auto_awesome: '#fde68a', celebration: '#f472b6', favorite: '#f472b6',
  rocket_launch: '#c4b5fd', flight: '#93c5fd', flight_takeoff: '#93c5fd', satellite_alt: '#a5b4fc', public: '#a5b4fc', bedtime: '#fde68a', sunny: '#fde047', rainy: '#93c5fd', thunderstorm: '#a5b4fc', ac_unit: '#bae6fd', cyclone: '#a78bfa', volcano: '#f97316',
  science: '#a3e635', biotech: '#a3e635', genetics: '#a3e635', pill: '#f472b6', vaccines: '#60a5fa', stethoscope: '#60a5fa', local_hospital: '#f87171', dentistry: '#f5f5f5', sick: '#a3e635',
  skull: '#e5e7eb', domino_mask: '#c4b5fd', theater_comedy: '#f472b6', movie: '#fca5a5', mic: '#f0abfc', music_note: '#f0abfc', nightlife: '#f472b6', podcasts: '#f0abfc',
  laptop_mac: '#86efac', sports_esports: '#c4b5fd', stadia_controller: '#c4b5fd', live_tv: '#fda4af', smartphone: '#e5e7eb', satellite: '#a5b4fc',
  directions_car: '#f87171', local_taxi: '#facc15', local_shipping: '#86efac', airport_shuttle: '#e5e7eb', moped: '#fb923c', sports_motorsports: '#fde047', traffic: '#4ade80',
  home: '#fbbf24', house: '#fbbf24', villa: '#fbbf24', door_open: '#d6a35c', bed: '#a5b4fc', account_balance: '#fde68a', school: '#fde047', hotel: '#fbbf24', castle: '#d6d3d1', location_city: '#93c5fd',
  sports_soccer: '#f5f5f5', fitness_center: '#fca5a5', phishing: '#38bdf8', casino: '#f472b6', handshake: '#fde68a', chat: '#93c5fd', target: '#f87171'
};
TP.ICONES = MAPA;
const NAO = new Set(['★', '✕', '→', '←', '⌫', '✚', '⬢', '♠', '♥']);
const RX = /(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]\uFE0F?(?:[\u{1F3FB}-\u{1F3FF}])?(?:\u200D[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?)*)/gu;
// cores que fazem parte do sentido (bolinhas e corações coloridos)
const CORE = { '🔴': '#ef4444', '🟠': '#f97316', '🟡': '#facc15', '🟢': '#22c55e', '🔵': '#3b82f6', '🟣': '#a855f7', '⚪': '#f5f5f5', '🟤': '#a16207', '⚫': '#71717a', '❤️': '#ef4444', '❤': '#ef4444', '💙': '#3b82f6', '💛': '#facc15', '💜': '#a855f7', '🩷': '#f472b6', '💔': '#ef4444' };
const corDe = (e, n) => CORE[e] || CORE[e.replace(/\uFE0F/g, '')] || COR[n];
const nomeDe = e => MAPA[e] || MAPA[e.replace(/\uFE0F/g, '')] || MAPA[e + '\uFE0F'] || null;
TP.nomeIcone = s => { if (!s) return null; if (/^[a-z0-9_]+$/.test(s)) return s; const m = String(s).match(RX); return m ? nomeDe(m[0]) : null; };
TP.corIcone = n => COR[n] || null;
TP.mi = (s, cor) => { const n = TP.nomeIcone(s); if (!n) return ''; const c = cor || COR[n]; return `<span class="mi"${c ? ` style="color:${c}"` : ''}>${n}</span>`; };
TP.semEmoji = s => String(s ?? '').replace(RX, m => NAO.has(m) ? m : '').replace(/\s{2,}/g, ' ').trim();
// troca emojis dos textos da página por ícones (ou tira)
function trocarNo(no) {
  const t = no.nodeValue; const ms = t && t.match(RX); if (!ms || ms.every(m => NAO.has(m))) return; RX.lastIndex = 0; // só símbolos permitidos: não mexe (evita laço infinito)
  const pai = no.parentNode; if (!pai || /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION)$/.test(pai.nodeName) || (pai.classList && pai.classList.contains('mi'))) return;
  const frag = document.createDocumentFragment(); let ult = 0, m;
  while ((m = RX.exec(t))) {
    if (m.index > ult) frag.appendChild(document.createTextNode(t.slice(ult, m.index)));
    if (NAO.has(m[0])) frag.appendChild(document.createTextNode(m[0]));
    else { const n = nomeDe(m[0]); if (n) { const s = document.createElement('span'); s.className = 'mi'; const cc = corDe(m[0], n); if (cc && (CORE[m[0]] || CORE[m[0].replace(/\uFE0F/g, '')] || !(pai.closest && pai.closest('.semcor')))) s.style.color = cc; s.textContent = n; frag.appendChild(s); } }
    ult = m.index + m[0].length;
  }
  let resto = t.slice(ult); if (ult && /^\s+$/.test(resto)) resto = ''; if (resto) frag.appendChild(document.createTextNode(resto));
  pai.replaceChild(frag, no);
}
TP.trocarEmojisEm = function (el) {
  if (!el) return; if (el.nodeType === 3) return trocarNo(el);
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const lista = []; let n; while ((n = w.nextNode())) lista.push(n); lista.forEach(trocarNo);
  // atributos visíveis
  el.querySelectorAll && el.querySelectorAll('[placeholder],[title]').forEach(x => { for (const a of ['placeholder', 'title']) if (x.getAttribute(a)) x.setAttribute(a, TP.semEmoji(x.getAttribute(a))); });
};
const obs = new MutationObserver(lista => { for (const r of lista) { if (r.type === 'characterData') trocarNo(r.target); else r.addedNodes.forEach(n => TP.trocarEmojisEm(n)); } });
obs.observe(document.body, { childList: true, subtree: true, characterData: true });
TP.trocarEmojisEm(document.body);
// fonte carregada? (sem ela o canvas não desenha os ícones)
TP.iconesProntos = false;
try { document.fonts.load('48px "TPIcones"', 'home').then(() => { TP.iconesProntos = true; document.body.classList.add('icones-ok'); }).catch(() => {}); } catch (e) {}
setTimeout(() => { TP.iconesProntos = true; document.body.classList.add('icones-ok'); }, 3000);
// desenha o ícone no canvas, centrado em x,y
TP.glifo = function (ctx, s, x, y, tam, cor, contorno) {
  const n = TP.nomeIcone(s); if (!n) return false;
  ctx.save(); ctx.font = `${Math.round(tam)}px "TPIcones"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (contorno) { ctx.lineWidth = Math.max(2, tam / 10); ctx.strokeStyle = contorno; ctx.lineJoin = 'round'; ctx.strokeText(n, x, y); }
  ctx.fillStyle = cor || corDe(String(s).trim(), n) || '#fff'; ctx.fillText(n, x, y); ctx.restore(); return true;
};
// canvas: qualquer emoji desenhado vira o ícone (ou some), em todo o jogo
(function () {
  let ctx0 = null; try { ctx0 = document.createElement('canvas').getContext('2d'); } catch (e) {}
  if (!ctx0) return; const P = Object.getPrototypeOf(ctx0); if (P._tpIcones) return; P._tpIcones = true;
  const fOrig = P.fillText, sOrig = P.strokeText;
  const tamanho = c => { const m = /(\d+(?:\.\d+)?)px/.exec(c.font); return m ? +m[1] : 16; };
  P.fillText = function (t, x, y, mw) {
    t = String(t); RX.lastIndex = 0; if (!RX.test(t)) return mw === undefined ? fOrig.call(this, t, x, y) : fOrig.call(this, t, x, y, mw);
    RX.lastIndex = 0; const so = t.replace(RX, m => NAO.has(m) ? m : '').trim(); const ms = t.match(RX).filter(m => !NAO.has(m));
    if (!so && ms.length) {
      if (!TP.iconesProntos) return; const tam = tamanho(this), passo = tam * 1.05;
      const al = this.textAlign; let x0 = al === 'center' ? x - (ms.length - 1) * passo / 2 : al === 'right' || al === 'end' ? x - (ms.length - 1) * passo : x;
      this.save(); this.font = `${Math.round(tam)}px "TPIcones"`;
      ms.forEach((m, i) => { const n = nomeDe(m); if (!n) return; const cor = corDe(m, n); if (cor) this.fillStyle = cor; fOrig.call(this, n, x0 + i * passo, y); });
      this.restore(); return;
    }
    return fOrig.call(this, so, x, y);
  };
  P.strokeText = function (t, x, y, mw) { t = String(t); RX.lastIndex = 0; if (RX.test(t)) { t = TP.semEmoji(t); if (!t) return; } return mw === undefined ? sOrig.call(this, t, x, y) : sOrig.call(this, t, x, y, mw); };
})();
})();
