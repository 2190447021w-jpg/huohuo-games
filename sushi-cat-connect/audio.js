/* Sushi Cat Connect: Conveyor Link - Cozy Izakaya Web Audio Synthesizer */
(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;
  var hostMuted = false;
  var paused = false;
  var bgmTimer = null;
  var bgmStep = 0;

  // Warm Japanese Yo-scale pentatonic (D4, E4, G4, A4, B4, D5, E5, G5)
  var CHORDS = [
    [293.66, 329.63, 440.00],
    [246.94, 293.66, 392.00],
    [220.00, 293.66, 329.63],
    [196.00, 246.94, 392.00]
  ];
  var KOTO = [587.33, 659.25, 783.99, 659.25, 587.33, 493.88, 440.00, 587.33];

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
    gain.gain.linearRampToValueAtTime(vol || 0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function woodblock(freq, dur, vol, delay) {
    if (!canPlay()) return;
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.14, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.015);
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
          tone(chord[i], 0.52, 'triangle', 0.016, i * 0.025);
        }
      } else if (beat === 2) {
        tone(chord[1] * 2, 0.24, 'sine', 0.013, 0);
      }
      if (bgmStep % 2 === 1) {
        var note = KOTO[bgmStep % KOTO.length];
        tone(note, 0.20, 'sine', 0.012, 0.02);
      }
      bgmStep = (bgmStep + 1) % 32;
    }, 480);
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
    playSelect: function () {
      woodblock(680, 0.055, 0.12, 0);
    },
    playDeselect: function () {
      woodblock(460, 0.045, 0.08, 0);
    },
    playMatch: function (combo) {
      var step = Math.min(10, Math.max(0, (combo || 1) - 1));
      var base = 440 * Math.pow(1.06, step);
      woodblock(base * 1.15, 0.07, 0.11, 0);
      tone(base, 0.16, 'triangle', 0.12, 0.01, base * 1.18);
      tone(base * 1.5, 0.18, 'sine', 0.09, 0.055);
      if (combo >= 3) {
        tone(base * 2, 0.20, 'sine', 0.07, 0.10);
      }
    },
    playInvalid: function () {
      woodblock(230, 0.09, 0.10, 0);
      tone(175, 0.11, 'triangle', 0.07, 0.03, 130);
    },
    playShuffle: function () {
      var notes = [392, 440, 493.88, 587.33, 659.25];
      for (var i = 0; i < notes.length; i++) {
        woodblock(notes[i], 0.06, 0.09, i * 0.04);
      }
    },
    playHint: function () {
      tone(659.25, 0.13, 'sine', 0.09, 0);
      tone(880, 0.16, 'sine', 0.09, 0.07);
    },
    playFreeze: function () {
      var notes = [880, 1046.5, 1318.5];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], 0.22, 'sine', 0.08, i * 0.05);
      }
    },
    playLevelClear: function () {
      var notes = [587.33, 659.25, 783.99, 880.00, 1174.66];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], 0.26, 'triangle', 0.13, i * 0.07);
      }
    },
    playGameOver: function () {
      tone(392.00, 0.20, 'triangle', 0.10, 0);
      tone(329.63, 0.20, 'triangle', 0.10, 0.16);
      tone(293.66, 0.32, 'triangle', 0.10, 0.32);
    },
    destroy: function () {
      stopBgm();
    }
  };

  global.SushiAudio = api;
})(window);
