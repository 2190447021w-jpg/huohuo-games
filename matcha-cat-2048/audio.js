/* Matcha Cat 2048 - Cozy Japanese Koto & Lo-Fi Web Audio Synthesizer (zero dependencies) */
(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;
  var hostMuted = false;
  var paused = false;
  var bgmTimer = null;
  var bgmStep = 0;

  // Japanese Yo pentatonic scale (D4, E4, G4, A4, B4, D5, E5, G5)
  var PENTATONIC = [293.66, 329.63, 392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77, 1174.66];
  var KOTO_PATTERN = [0, 2, 3, 5, 4, 2, 1, 3, 5, 6, 5, 3, 2, 4, 3, 0];
  var PAD_CHORDS = [
    [146.83, 220.00, 293.66], // D5/sus
    [164.81, 246.94, 329.63], // Em
    [196.00, 246.94, 293.66], // G
    [146.83, 196.00, 246.94]  // G/D
  ];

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
    gain.gain.linearRampToValueAtTime(vol || 0.1, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.025);
  }

  function kotoPluck(freq, vol, delay) {
    if (!canPlay()) return;
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var harm = c.createOscillator();
    var gain = c.createGain();
    osc.type = 'triangle';
    harm.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harm.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.045, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    harm.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    harm.start(now);
    osc.stop(now + 0.58);
    harm.stop(now + 0.58);
  }

  function startBgm() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (!canPlay() || !ctx || ctx.state !== 'running') return;
      var noteIdx = KOTO_PATTERN[bgmStep % KOTO_PATTERN.length];
      kotoPluck(PENTATONIC[noteIdx], 0.026, 0);
      if (bgmStep % 4 === 0) {
        var chord = PAD_CHORDS[(bgmStep / 4) % PAD_CHORDS.length];
        for (var i = 0; i < chord.length; i++) {
          tone(chord[i], 1.5, 'sine', 0.012, 0);
        }
      }
      bgmStep++;
    }, 520);
  }

  var MatchaAudio = {
    unlock: function () {
      ensureCtx();
      startBgm();
    },
    isMuted: function () { return muted; },
    setMuted: function (m) {
      muted = !!m;
      if (ctx && (muted || hostMuted || paused)) {
        ctx.suspend().catch(function () {});
      } else if (ctx && canPlay()) {
        ctx.resume().catch(function () {});
      }
    },
    setHostMuted: function (m) {
      hostMuted = !!m;
      if (ctx && (muted || hostMuted || paused)) {
        ctx.suspend().catch(function () {});
      } else if (ctx && canPlay()) {
        ctx.resume().catch(function () {});
      }
    },
    setPaused: function (p) {
      paused = !!p;
      if (ctx && (muted || hostMuted || paused)) {
        ctx.suspend().catch(function () {});
      } else if (ctx && canPlay()) {
        ctx.resume().catch(function () {});
      }
    },
    playClick: function () {
      tone(587.33, 0.06, 'sine', 0.07, 0, 680);
    },
    playSlide: function () {
      tone(220, 0.065, 'triangle', 0.055, 0, 290);
    },
    playMerge: function (value) {
      var tier = Math.max(0, Math.min(PENTATONIC.length - 1, Math.round(Math.log2(value || 2)) - 1));
      var base = PENTATONIC[tier];
      tone(base, 0.14, 'sine', 0.10, 0, base * 1.12);
      kotoPluck(base * 1.5, 0.065, 0.03);
    },
    playCombo: function (combo) {
      var start = Math.min(5, combo);
      for (var i = 0; i < 3; i++) {
        kotoPluck(PENTATONIC[Math.min(PENTATONIC.length - 1, start + i * 2)], 0.06, i * 0.065);
      }
    },
    playOrderComplete: function () {
      var notes = [587.33, 783.99, 987.77, 1174.66];
      for (var i = 0; i < notes.length; i++) {
        kotoPluck(notes[i], 0.075, i * 0.075);
      }
    },
    playBooster: function () {
      tone(440, 0.12, 'triangle', 0.09, 0, 660);
      tone(660, 0.18, 'sine', 0.09, 0.08, 880);
    },
    playUnlock: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        tone(notes[i], 0.22, 'triangle', 0.09, i * 0.07);
      }
    },
    playVictory: function () {
      var notes = [587.33, 659.25, 783.99, 987.77, 1174.66];
      for (var i = 0; i < notes.length; i++) {
        kotoPluck(notes[i], 0.09, i * 0.09);
      }
    },
    playGameOver: function () {
      tone(392.00, 0.22, 'triangle', 0.08, 0, 329.63);
      tone(329.63, 0.30, 'triangle', 0.08, 0.18, 261.63);
    }
  };

  global.MatchaAudio = MatchaAudio;
})(window);
