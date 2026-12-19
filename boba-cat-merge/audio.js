/* Boba Cat Merge: Tea Shop — Procedural Web Audio SFX & Cozy Cafe BGM */
(function (global) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var bgmGain = null;
  var sfxGain = null;
  var userMuted = false;
  var hostMuted = false;
  var paused = false;
  var bgmTimer = null;
  var bgmStep = 0;

  // Pentatonic C-major warm cafe scale (Hz)
  var MERGE_NOTES = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
  var BGM_CHORDS = [
    [261.63, 329.63, 392.00, 493.88], // Cmaj7
    [220.00, 261.63, 329.63, 392.00], // Am7
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [196.00, 246.94, 293.66, 349.23], // G7
  ];
  var BGM_MELODY = [523.25, 0, 659.25, 587.33, 523.25, 440.00, 0, 392.00, 440.00, 523.25, 0, 659.25, 783.99, 659.25, 587.33, 0];

  function isMuted() {
    return userMuted || hostMuted || paused;
  }

  function applyGain() {
    if (!masterGain || !ctx) return;
    var target = isMuted() ? 0.0001 : 1.0;
    try {
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.03);
    } catch (e) {}
  }

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended' && !paused) {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      masterGain = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      bgmGain.gain.value = 0.16;
      sfxGain.gain.value = 0.42;
      bgmGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
      applyGain();
      startBgmLoop();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function playTone(freq, type, startOffset, duration, vol, dest, slideTo) {
    if (!ctx || isMuted()) return;
    var now = ctx.currentTime + (startOffset || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.25, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(dest || sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (!ctx || ctx.state !== 'running' || isMuted()) return;
      var bar = Math.floor(bgmStep / 4) % BGM_CHORDS.length;
      if (bgmStep % 4 === 0) {
        var chord = BGM_CHORDS[bar];
        for (var i = 0; i < chord.length; i++) {
          playTone(chord[i], 'triangle', i * 0.03, 1.35, 0.14, bgmGain);
        }
      }
      var mel = BGM_MELODY[bgmStep % BGM_MELODY.length];
      if (mel > 0) {
        playTone(mel, 'sine', 0, 0.36, 0.16, bgmGain);
      }
      bgmStep = (bgmStep + 1) % 64;
    }, 460);
  }

  var BobaAudio = {
    unlock: function () {
      ensureContext();
    },
    setUserMuted: function (m) {
      userMuted = !!m;
      applyGain();
    },
    setHostMuted: function (m) {
      hostMuted = !!m;
      applyGain();
    },
    setPaused: function (p) {
      paused = !!p;
      applyGain();
      if (ctx) {
        if (paused && ctx.state === 'running') ctx.suspend().catch(function () {});
        else if (!paused && ctx.state === 'suspended') ctx.resume().catch(function () {});
      }
    },
    isUserMuted: function () {
      return userMuted;
    },
    playDrop: function () {
      ensureContext();
      playTone(340, 'sine', 0, 0.11, 0.24, sfxGain, 210);
    },
    playBounce: function (intensity) {
      if (!ctx || isMuted()) return;
      var v = Math.min(0.14, Math.max(0.03, intensity * 0.06));
      playTone(170 + Math.random() * 60, 'sine', 0, 0.06, v, sfxGain, 110);
    },
    playMerge: function (newTier, combo) {
      ensureContext();
      var idx = Math.min(MERGE_NOTES.length - 1, Math.max(0, newTier + Math.min(3, (combo || 1) - 1)));
      var base = MERGE_NOTES[idx];
      // Bubble pop + warm marimba chime
      playTone(base * 0.75, 'sine', 0, 0.09, 0.24, sfxGain, base * 1.4);
      playTone(base, 'triangle', 0.02, 0.28, 0.32, sfxGain);
      playTone(base * 1.5, 'sine', 0.05, 0.22, 0.18, sfxGain);
      if (newTier >= 6) {
        playTone(base * 2, 'triangle', 0.1, 0.35, 0.22, sfxGain);
      }
    },
    playOrderComplete: function () {
      ensureContext();
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 'triangle', i * 0.07, 0.28, 0.28, sfxGain);
      }
    },
    playShake: function () {
      ensureContext();
      for (var i = 0; i < 4; i++) {
        playTone(220 + i * 55, 'sine', i * 0.06, 0.09, 0.22, sfxGain, 160);
      }
    },
    playPop: function () {
      ensureContext();
      playTone(460, 'sine', 0, 0.12, 0.3, sfxGain, 880);
      playTone(740, 'triangle', 0.04, 0.15, 0.22, sfxGain);
    },
    playGameOver: function () {
      ensureContext();
      var notes = [392.0, 349.23, 329.63, 261.63];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 'triangle', i * 0.14, 0.32, 0.26, sfxGain);
      }
    },
    playClick: function () {
      ensureContext();
      playTone(540, 'sine', 0, 0.055, 0.18, sfxGain, 660);
    }
  };

  global.BobaAudio = BobaAudio;
})(window);
