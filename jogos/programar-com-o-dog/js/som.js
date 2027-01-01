/* Sons curtos feitos na hora, sem arquivo */
window.SOM = (() => {
  let a = null; const ctx = () => { if (!GUARDA.d.som) return null; try { a = a || new (window.AudioContext || window.webkitAudioContext)(); if (a.state === 'suspended') a.resume(); } catch (e) { return null; } return a; };
  function nota(f, t, d, tipo = 'triangle', v = 0.12) { const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), i = c.currentTime + t; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, i); g.gain.linearRampToValueAtTime(v, i + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, i + d); o.connect(g).connect(c.destination); o.start(i); o.stop(i + d + 0.02); }
  return {
    lampada: () => { nota(880, 0, 0.5); nota(1318, 0.07, 0.7, 'sine', 0.09); }, chave: () => { nota(180, 0, 0.05, 'square', 0.05); nota(320, 0.03, 0.04, 'square', 0.04); }, ops: () => { nota(220, 0, 0.18, 'triangle', 0.1); nota(185, 0.12, 0.26, 'triangle', 0.1); },
    fim: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { nota(f, i * 0.1, 0.7); nota(f / 2, i * 0.1, 0.5, 'sine', 0.07); }), toque: () => nota(660, 0, 0.07, 'sine', 0.06),
  };
})();
