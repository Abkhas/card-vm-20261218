// THE SECOND TIDE — synthesized feel: card snap, chain chime,
// tide wash, victory flourish. No audio files; labels on screen
// carry the same information for silent play.
(function (root) {
  'use strict';

  let ctx = null;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when) {
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'sine'; osc.frequency.value = freq;
    const t = ac.currentTime + (when || 0);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  const api = {
    deal: function () { tone(320, 0.09, 'triangle', 0.05); tone(480, 0.09, 'triangle', 0.04, 0.06); },
    snap: function () { tone(720, 0.07, 'square', 0.03); },
    chain: function (n) { tone(660 + n * 110, 0.16, 'sine', 0.07); tone(990 + n * 110, 0.2, 'sine', 0.05, 0.07); },
    flip: function () { tone(240, 0.35, 'sine', 0.07); tone(360, 0.35, 'sine', 0.06, 0.12); },
    hurt: function () { tone(140, 0.22, 'sawtooth', 0.05); },
    victory: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.08, i * 0.13); }); },
    defeat: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.07, i * 0.16); }); },
  };
  root.SecondTideAudio = api;
})(typeof window !== 'undefined' ? window : globalThis);
