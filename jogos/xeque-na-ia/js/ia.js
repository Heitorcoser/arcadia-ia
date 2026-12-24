/* Conversa com a IA escolhida. A chave vai direto do aparelho para o provedor:
   nunca passa pelos servidores da Arcádia nem é salva na nuvem da conta. */
'use strict';
(function () {
const PROVEDORES = {
  groq: { nome: 'Groq (tem plano grátis)', base: 'https://api.groq.com/openai/v1', chaves: 'https://console.groq.com/keys', prefere: /qwen/i, limite: 'max_completion_tokens' },
  openrouter: { nome: 'OpenRouter', base: 'https://openrouter.ai/api/v1', chaves: 'https://openrouter.ai/keys', prefere: /qwen.*:free|:free/i, limite: 'max_tokens' },
  gemini: { nome: 'Google Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', chaves: 'https://aistudio.google.com/apikey', prefere: /gemini.*flash(?!.*(image|tts|live|audio))/i, limite: 'max_tokens' },
  openai: { nome: 'OpenAI', base: 'https://api.openai.com/v1', chaves: 'https://platform.openai.com/api-keys', prefere: /mini/i, limite: 'max_completion_tokens' },
  outro: { nome: 'Outro (compatível com OpenAI)', base: '', chaves: '', prefere: /qwen/i, limite: 'max_tokens' },
};
// modelos que não conversam: áudio, imagem, filtros, vetores
const FORA = /whisper|orpheus|guard|tts|embed|dall-e|image|audio|moderation|realtime|transcri|sora|veo|imagen|lyria|aqa|live|babbage|davinci|instruct-0914/i;

class ErroIA extends Error { constructor(msg, extra = {}) { super(msg); Object.assign(this, extra); } }

function base(cfg) {
  const b = (cfg.provedor === 'outro' ? cfg.url : PROVEDORES[cfg.provedor].base).trim().replace(/\/+$/, '').replace(/\/chat\/completions$/, '');
  let u; try { u = new URL(b); } catch { throw new ErroIA('O endereço da API não é válido.', { config: true }); }
  const local = ['localhost', '127.0.0.1'].includes(u.hostname);
  if (u.protocol !== 'https:' && !local) throw new ErroIA('O endereço precisa começar com https:// para a chave ir protegida.', { config: true });
  return b;
}
async function pedir(cfg, caminho, corpo, sinal) {
  if (!cfg.chave && cfg.provedor !== 'outro') throw new ErroIA('Falta a sua chave de API.', { config: true });
  const headers = {};
  if (cfg.chave) headers.authorization = 'Bearer ' + cfg.chave.trim();
  if (corpo) headers['content-type'] = 'application/json';
  const corte = AbortSignal.timeout(60000);
  let r;
  try { r = await fetch(base(cfg) + caminho, { method: corpo ? 'POST' : 'GET', headers, body: corpo && JSON.stringify(corpo), signal: sinal ? (AbortSignal.any ? AbortSignal.any([sinal, corte]) : sinal) : corte, referrerPolicy: 'no-referrer' }); }
  catch (e) {
    if (e instanceof ErroIA) throw e;
    if (sinal?.aborted) throw new ErroIA('cancelado', { cancelado: true });
    throw new ErroIA(e.name === 'TimeoutError' ? 'A IA demorou mais de 1 minuto para responder.' : 'Não deu para falar com o provedor. Confira a internet e o endereço.');
  }
  if (r.ok) return r.json();
  let detalhe = ''; try { const j = await r.json(); detalhe = String((Array.isArray(j) ? j[0] : j)?.error?.message ?? ''); } catch {}
  if (r.status === 400 && /api.?key/i.test(detalhe)) throw new ErroIA('O provedor recusou a chave. Confira se copiou inteira.', { config: true });
  if (r.status === 429) {
    const s = Number(r.headers.get('retry-after')) || Number(/in ([\d.]+)s/.exec(detalhe)?.[1]) || 0;
    throw new ErroIA('O limite de uso da sua chave acabou por enquanto.', { status: 429, espera: Math.ceil(s) });
  }
  const msg = { 401: 'O provedor recusou a chave. Confira se copiou inteira.', 402: 'Sua conta no provedor está sem créditos.', 403: 'Sua chave não tem acesso a esse modelo.', 404: 'Esse modelo não existe nesse provedor.' }[r.status]
    ?? `O provedor respondeu com erro ${r.status}.`;
  throw new ErroIA(msg, { status: r.status, config: r.status < 500, detalhe });
}

async function modelos(cfg) {
  const j = await pedir(cfg, '/models');
  const l = (j.data ?? []).filter(m => m.active !== false).map(m => String(m.id).replace(/^models\//, '')).filter(id => !FORA.test(id)).sort();
  const pref = PROVEDORES[cfg.provedor].prefere;
  return { lista: l, sugerido: l.find(id => pref.test(id)) ?? l[0] ?? '' };
}

const dormir = (ms, sinal) => new Promise((ok, no) => { const t = setTimeout(ok, ms); sinal?.addEventListener('abort', () => { clearTimeout(t); no(new ErroIA('cancelado', { cancelado: true })); }, { once: true }); });

async function conversar(cfg, messages, sinal, aoEsperar) {
  const P = PROVEDORES[cfg.provedor], corpo = { model: cfg.modelo, messages, [P.limite]: 2000 };
  if (cfg.provedor === 'groq') { // o plano grátis da Groq libera poucos tokens de saída por minuto
    const raciocina = /gpt-oss/i.test(cfg.modelo);
    corpo[P.limite] = raciocina ? 900 : 400;
    if (/qwen/i.test(cfg.modelo)) corpo.reasoning_effort = 'none'; else if (raciocina) corpo.reasoning_effort = 'low';
  }
  for (let i = 0; ; i++) {
    try {
      const j = await pedir(cfg, '/chat/completions', corpo, sinal);
      const c = j.choices?.[0]?.message?.content;
      return (Array.isArray(c) ? c.map(x => x.text ?? '').join('') : String(c ?? '')).replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
    } catch (e) {
      if (e.status === 400 && corpo.reasoning_effort) { delete corpo.reasoning_effort; continue; }
      if (e.status === 429 && e.espera > 0 && e.espera <= 60 && i < 3) { aoEsperar(Date.now() + e.espera * 1000 + 500); await dormir(e.espera * 1000 + 500, sinal); aoEsperar(0); continue; }
      throw e;
    }
  }
}

const NIVEL = {
  iniciante: 'Your opponent is a beginner. Play simple, natural developing moves and be kind and encouraging.',
  normal: 'Play to win.',
  forte: 'Play to win. The legal list was already reduced to strong candidate moves: compare them carefully.',
};
/** Pede um lance. Devolve {lance, fala, recusados}; lance null se não veio nenhum válido em 3 tentativas. */
async function escolherLance({ cfg, fen, historia, candidatos, nivel, sinal, aoEsperar }) {
  const p = Regras.lerFen(fen);
  const tab = Array.from({ length: 8 }, (_, y) => `${8 - y}  ${p.b.slice(y * 8, y * 8 + 8).map(c => c || '.').join(' ')}`).join('\n') + '\n   a b c d e f g h';
  const msgs = [
    { role: 'system', content: `You are a chess player in a friendly game. ${NIVEL[nivel]} Before choosing, check what the last move threatens and whether your move leaves a piece undefended.` },
    { role: 'user', content: `You play ${p.vez === 'w' ? 'White (uppercase)' : 'Black (lowercase)'}. It is your turn.\n\nBoard:\n${tab}\n\nFEN: ${fen}\nMoves so far: ${historia || '(none)'}\nYour legal moves: ${candidatos.join(', ')}\n\nAnswer ONLY with a JSON object: {"analysis":"<at most 50 words>","move":"<exactly one of the legal moves>","comment":"<one short sentence in simple Brazilian Portuguese telling your opponent the idea of your move>"}` },
  ];
  const recusados = [];
  for (let t = 0; t < 3; t++) {
    const extra = recusados.length ? [{ role: 'user', content: `Not legal: ${recusados.join(', ')}. Pick exactly one move from the legal list.` }] : [];
    const txt = await conversar(cfg, [...msgs, ...extra], sinal, aoEsperar);
    let j = {}; try { j = JSON.parse(txt.match(/\{[^{}]*\}/g)?.at(-1) ?? '{}'); } catch {}
    const lance = j.move ? Regras.interpretar(p, j.move) : null;
    if (lance) return { lance, fala: typeof j.comment === 'string' ? j.comment.slice(0, 220) : '', recusados };
    recusados.push(j.move ? String(j.move).slice(0, 12) : 'resposta sem lance');
  }
  return { lance: null, fala: '', recusados };
}
window.IA = { PROVEDORES, ErroIA, modelos, escolherLance };
})();
