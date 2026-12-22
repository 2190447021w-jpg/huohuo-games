/* HexaCore audio: synthesized Web Audio clicks, chimes and sweeps. */
(function (global) {
  'use strict';
  var ctx = null, master = null, muted = false, hostMuted = false, paused = false;
  function unlock() {
    try {
      if (!ctx) {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {}
  }
  function audible() { return ctx && !muted && !hostMuted && !paused; }
  function tone(freq, dur, type, vol, delay, slide) {
    if (!audible()) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  function noise(dur, vol, delay, freq) {
    if (!audible()) return;
    try {
      var t0 = ctx.currentTime + (delay || 0);
      var n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ctx.createBufferSource(); src.buffer = buf;
      var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1800;
      var g = ctx.createGain(); g.gain.value = vol || 0.15;
      src.connect(f); f.connect(g); g.connect(master); src.start(t0);
    } catch (e) {}
  }
  var A = {
    unlock: unlock,
    setMuted: function (m) { muted = !!m; },
    isMuted: function () { return muted; },
    setHostMuted: function (m) { hostMuted = !!m; },
    setPaused: function (p) { paused = !!p; },
    click: function () { tone(1400, 0.04, 'square', 0.06); },
    select: function () { tone(880, 0.06, 'triangle', 0.12); tone(1320, 0.05, 'sine', 0.06, 0.03); },
    rotate: function () { tone(620, 0.07, 'triangle', 0.12, 0, 980); noise(0.04, 0.05, 0, 3200); },
    place: function () { tone(180, 0.09, 'sine', 0.35, 0, 90); noise(0.05, 0.12, 0, 2400); tone(1200, 0.03, 'square', 0.05, 0.01); },
    invalid: function () { tone(150, 0.12, 'sawtooth', 0.08, 0, 110); },
    clear: function (n) {
      var base = 520 + Math.min(n || 0, 6) * 60;
      [0, 4, 7, 12].forEach(function (s, i) { tone(base * Math.pow(2, s / 12), 0.28, 'triangle', 0.16, i * 0.05); });
      noise(0.25, 0.08, 0, 4000);
    },
    chain: function (lvl) {
      var base = 660 * Math.pow(2, Math.min(lvl, 6) / 12);
      [0, 3, 7, 10, 12].forEach(function (s, i) { tone(base * Math.pow(2, s / 12), 0.3, 'sine', 0.14, i * 0.045); });
    },
    crack: function () { noise(0.12, 0.2, 0, 1500); tone(300, 0.08, 'square', 0.06); },
    laser: function () { tone(1800, 0.22, 'sawtooth', 0.06, 0, 300); },
    overload: function () { tone(120, 0.4, 'sawtooth', 0.12, 0, 60); },
    draft: function () { [0, 7, 12, 16].forEach(function (s, i) { tone(440 * Math.pow(2, s / 12), 0.35, 'triangle', 0.13, i * 0.07); }); },
    stageClear: function () { [0, 4, 7, 12, 16, 19].forEach(function (s, i) { tone(523 * Math.pow(2, s / 12), 0.45, 'triangle', 0.14, i * 0.08); }); },
    gameOver: function () { [0, -3, -7, -12].forEach(function (s, i) { tone(392 * Math.pow(2, s / 12), 0.4, 'sine', 0.14, i * 0.12); }); },
    reward: function () { [12, 16, 19, 24].forEach(function (s, i) { tone(440 * Math.pow(2, s / 12), 0.25, 'sine', 0.12, i * 0.06); }); }
  };
  global.HexAudio = A;
})(window);
