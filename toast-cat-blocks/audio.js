/* Toast Cat Blocks - Cozy Bakery Web Audio Synthesizer (zero dependencies) */
(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;
  var hostMuted = false;
  var paused = false;
  var bgmTimer = null;
  var bgmStep = 0;

  // Warm cozy bakery acoustic chord progression (C major7 -> Am7 -> Fmaj7 -> G6)
  var CHORDS = [
    [261.63, 329.63, 392.00, 493.88],
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 246.94, 293.66, 329.63]
  ];
  var MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.00];

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === 'suspended' && !paused && !muted && !hostMuted) {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function canPlay() {
    return !muted && !hostMuted && !paused;
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!canPlay()) return;
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.12, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, vol, highpassHz) {
    if (!canPlay()) return;
    var c = ensureCtx();
    if (!c) return;
    var sampleCount = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, sampleCount, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    var src = c.createBufferSource();
    src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = highpassHz || 1400;
    var gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.09, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function startBgm() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (!canPlay() || !ctx || ctx.state !== 'running') return;
      var bar = Math.floor(bgmStep / 4) % CHORDS.length;
      var beat = bgmStep % 4;
      var chord = CHORDS[bar];
      if (beat === 0) {
        for (var i = 0; i < chord.length; i++) {
          tone(chord[i], 0.55, 'triangle', 0.018, i * 0.02);
        }
      } else {
        var note = chord[beat % chord.length];
        tone(note * 2, 0.24, 'sine', 0.014, 0);
      }
      if (bgmStep % 2 === 1) {
        var m = MELODY[bgmStep % MELODY.length];
        tone(m, 0.22, 'sine', 0.012, 0.03);
      }
      bgmStep = (bgmStep + 1) % 32;
    }, 460);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  var api = {
    unlock: function () {
      ensureCtx();
      startBgm();
    },
    isMuted: function () { return muted; },
    setMuted: function (m) {
      muted = !!m;
      if (ctx) {
        if (muted || hostMuted || paused) ctx.suspend().catch(function () {});
        else ctx.resume().catch(function () {});
      }
    },
    setHostMuted: function (m) {
      hostMuted = !!m;
      if (ctx) {
        if (muted || hostMuted || paused) ctx.suspend().catch(function () {});
        else ctx.resume().catch(function () {});
      }
    },
    setPaused: function (p) {
      paused = !!p;
      if (ctx) {
        if (paused || muted || hostMuted) ctx.suspend().catch(function () {});
        else ctx.resume().catch(function () {});
      }
    },
    playPickup: function () {
      tone(420, 0.07, 'sine', 0.08, 0, 560);
    },
    playPlace: function () {
      // Warm wooden bakery tray thud + crisp toast crunch
      tone(210, 0.09, 'triangle', 0.14, 0, 120);
      tone(480, 0.06, 'sine', 0.07, 0.015, 620);
      noiseBurst(0.05, 0.07, 1700);
    },
    playInvalid: function () {
      tone(190, 0.11, 'sawtooth', 0.06, 0, 140);
    },
    playClear: function (linesCount, streak) {
      var base = 523.25 * Math.pow(1.06, Math.min(8, (streak || 1) - 1));
      var steps = [1, 1.25, 1.5, 2];
      var count = Math.min(4, Math.max(2, linesCount + 1));
      for (var i = 0; i < count; i++) {
        tone(base * steps[i], 0.22, 'triangle', 0.12, i * 0.055);
        tone(base * steps[i] * 2, 0.15, 'sine', 0.05, i * 0.055 + 0.02);
      }
      noiseBurst(0.08, 0.06, 2400);
    },
    playOrderComplete: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], 0.24, 'triangle', 0.13, i * 0.07);
      }
    },
    playHammer: function () {
      tone(180, 0.16, 'sawtooth', 0.12, 0, 75);
      noiseBurst(0.14, 0.12, 1100);
      tone(660, 0.14, 'triangle', 0.09, 0.08, 880);
    },
    playRefresh: function () {
      tone(340, 0.09, 'sine', 0.08, 0, 520);
      tone(520, 0.11, 'sine', 0.09, 0.07, 740);
    },
    playGameOver: function () {
      tone(392, 0.2, 'triangle', 0.1, 0);
      tone(349.23, 0.2, 'triangle', 0.1, 0.16);
      tone(293.66, 0.32, 'triangle', 0.1, 0.32);
    },
    destroy: function () {
      stopBgm();
    }
  };

  global.ToastAudio = api;
})(window);
