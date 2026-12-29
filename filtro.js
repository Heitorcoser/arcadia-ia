/* ARCÁDIA IA · filtro de palavras do chat e dos textos (troca por ####, como no Roblox) */
// >>> filtro de palavras (o mesmo bloco está no filtro.js do site e no Code.gs do servidor: mude nos dois)
var ArcadiaFiltro = (function () {
  var GRAVE = 'porn\\w*|hentai|nsfw|rule34|r34|sexo|sexy|sex|nudes?|nudez|nuas?|putaria|buceta|xoxota|pussy|boobs|penis|vagina|punheta|gozad\\w*|gore|snuff|decapitad\\w*|esquartej\\w*|estupr\\w*|rape|onlyfans|nigg(a|er|uh)s?|crioul[oa]s?|negrinh[oa]s?|nazis?|nazistas?|hitler|heil|holocausto|viad[oa]s?|viadinh[oa]s?|bichas?|traveco|sapatao|retardad[oa]s?|mongoloides?|terrorist\\w*|loli(s|con)?|shota(con)?|pedofil\\w*|pedophil\\w*';
  var LEVE = 'porra|caralh\\w*|merdas?|bostas?|fod[ae]\\w*|fodid[oa]s?|put[ao]s?|putinh[ao]s?|fdp|pqp|vsf|vtnc|tnc|krl|crl|arrombad\\w*|cuzao|cuzinho|cu|desgracad[oa]s?|piranhas?|vagabund[oa]s?|otari[oa]s?|babac[ao]s?|cornos?|idiotas?|imbecis?|imbecil|shit|fuck\\w*|bitch\\w*|asshole|cock|cunt|bastard|tchoice|dchoice|thechoice|dachoice|dechoice';
  var FRASES = /^(pau duro|sieg heil|white power|rule 34|macaco preto|(th?e|teh|tha|da|de|d|t) t?choi[cs]e)$/;
  var PALAVRA = new RegExp('^(' + GRAVE + '|' + LEVE + ')$');
  var RAIZ = /(porn|hentai|xvideo|nigger|nigga|hitler|buceta|xoxota|pedofil|lolicon|shotacon|estupr|punheta|caralh|onlyfans|arrombad)/;
  // termos fortes: bastam para bloquear um jogo (texto na tela, nos scripts ou falado nos sons)
  var FORTE = new RegExp('^(porn\\w*|hentai|xvideos?|rule34|r34|buceta|xoxota|pussy|punheta|nudes|onlyfans|nigg(a|er|uh)s?|crioul[oa]s?|hitler|loli(s|con)?|shota(con)?|pedofil\\w*|pedophil\\w*|estupr\\w*|snuff)$');
  var FORTE_RAIZ = /(porn|hentai|xvideo|nigger|nigga|buceta|xoxota|pedofil|lolicon|shotacon|estupr|punheta|onlyfans)/;
  var FORTE_FRASES = /^(sieg heil|white power|child porn\w*|rule 34)$/;
  var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's' };
  function semAcento(t) { t = String(t || '').toLowerCase(); try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {} return t; }
  // formas de uma palavra para comparar: com troca de números por letras, sem números e com letras repetidas juntadas
  function formas(tok) {
    var t = semAcento(tok), a = t.replace(/[0134578@$]/g, function (c) { return LEET[c] || c; }).replace(/[^a-z]/g, ''), b = t.replace(/[^a-z]/g, '');
    var f = [a, b, a.replace(/(.)\1{2,}/g, '$1'), b.replace(/(.)\1{2,}/g, '$1')];
    return f.filter(function (x, i) { return x && f.indexOf(x) === i; });
  }
  function ruim(tok) { return formas(tok).some(function (f) { return PALAVRA.test(f) || RAIZ.test(f); }); }
  function parRuim(a, b) { var fa = formas(a), fb = formas(b); return fa.some(function (x) { return fb.some(function (y) { return FRASES.test(x + ' ' + y); }); }); }
  function tampar(t) { return new Array(t.length + 1).join('#'); }
  // troca cada palavra proibida por ####, como no Roblox
  function censurar(texto) {
    if (texto == null) return texto;
    var p = String(texto).split(/(\s+)/), idx = [];
    for (var i = 0; i < p.length; i++) if (p[i] && !/^\s+$/.test(p[i])) idx.push(i);
    var tapar = {};
    idx.forEach(function (i, k) { if (ruim(p[i])) tapar[i] = 1; if (k > 0 && parRuim(p[idx[k - 1]], p[i])) { tapar[i] = 1; tapar[idx[k - 1]] = 1; } });
    for (var j in tapar) p[j] = tampar(p[j]);
    return p.join('');
  }
  // true se o texto tem um termo forte (pornografia, abuso infantil, ódio racial, nazismo)
  function temGrave(texto) {
    var p = String(texto == null ? '' : texto).split(/\s+/).filter(Boolean);
    for (var i = 0; i < p.length; i++) {
      var f = formas(p[i]);
      if (f.some(function (x) { return FORTE.test(x) || FORTE_RAIZ.test(x); })) return true;
      if (i > 0) { var fa = formas(p[i - 1]); if (fa.some(function (x) { return f.some(function (y) { return FORTE_FRASES.test(x + ' ' + y); }); })) return true; }
    }
    return false;
  }
  function temProibido(texto) { return censurar(texto) !== String(texto == null ? '' : texto); }
  return { censurar: censurar, temProibido: temProibido, temGrave: temGrave };
})();
// <<< filtro de palavras
if (typeof window !== 'undefined') window.ArcadiaFiltro = ArcadiaFiltro;
