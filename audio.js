/* Tiny synthesized sound effects (no audio files). */
const SFX = (() => {
  let ac = null, enabled = true;
  const ctx = () => ac || (ac = new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, at, dur, type = 'sine', vol = 0.08) {
    const c = ctx(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const sounds = {
    click: () => tone(660, 0, 0.06, 'square', 0.03),
    ok: () => { tone(660, 0, 0.1); tone(990, 0.09, 0.16); },
    done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.25)),
    level: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.32, 'triangle', 0.1)),
    warn: () => { tone(180, 0, 0.3, 'sawtooth', 0.07); tone(140, 0.25, 0.4, 'sawtooth', 0.07); },
    ding: () => tone(1200, 0, 0.5, 'sine', 0.09),
    ach: () => { tone(880, 0, 0.12, 'triangle', 0.08); tone(1175, 0.1, 0.25, 'triangle', 0.08); },
  };
  return {
    set(v) { enabled = !!v; },
    get on() { return enabled; },
    play(name) { if (!enabled) return; try { sounds[name] && sounds[name](); } catch { /* audio unavailable */ } },
  };
})();
