/* Mochi Cat Sort - Procedural Web Audio Synthesizer (zero external assets) */
(function (global) {
  'use strict';

  var ctx = null;
  var userMuted = false;
  var hostMuted = false;
  var paused = false;
  var bgmTimer = null;
  var bgmStep = 0;

  var PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  var BGM_NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0, 440.0, 523.25, 392.0, 329.63];

  function isSilent() {
    return userMuted || hostMuted || paused;
  }

  function ensureCtx() {
    if (isSilent()) return null;
    if (!ctx) {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.12, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function startBgmLoop() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (isSilent() || !ctx || ctx.state !== 'running') return;
      var note = BGM_NOTES[bgmStep % BGM_NOTES.length];
      bgmStep++;
      tone(note, 0.36, 'triangle', 0.022, 0);
      if (bgmStep % 4 === 0) tone(note * 2, 0.24, 'sine', 0.014, 0.04);
    }, 520);
  }

  function stopBgmLoop() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }

  var api = {
    unlock: function () {
      ensureCtx();
      startBgmLoop();
    },
    setUserMuted: function (m) {
      userMuted = !!m;
      if (userMuted && ctx && ctx.state === 'running') {
        try { ctx.suspend(); } catch (e) {}
      } else if (!isSilent() && ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
    },
    isUserMuted: function () { return userMuted; },
    setHostMuted: function (m) {
      hostMuted = !!m;
      if (isSilent() && ctx && ctx.state === 'running') {
        try { ctx.suspend(); } catch (e) {}
      } else if (!isSilent() && ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
    },
    setPaused: function (p) {
      paused = !!p;
      if (paused) {
        if (ctx && ctx.state === 'running') { try { ctx.suspend(); } catch (e) {} }
      } else if (!isSilent() && ctx && ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
    },
    pickup: function () {
      tone(420, 0.09, 'sine', 0.11, 0, 620);
    },
    drop: function () {
      tone(340, 0.1, 'triangle', 0.13, 0, 220);
      tone(510, 0.06, 'sine', 0.06, 0.02, 460);
    },
    invalid: function () {
      tone(210, 0.11, 'sawtooth', 0.05, 0, 165);
    },
    match: function (combo) {
      var idx = Math.min(PENTATONIC.length - 3, Math.max(0, (combo || 1) - 1));
      tone(PENTATONIC[idx], 0.16, 'triangle', 0.14, 0);
      tone(PENTATONIC[idx + 1], 0.18, 'sine', 0.14, 0.06);
      tone(PENTATONIC[idx + 2], 0.28, 'sine', 0.16, 0.12);
    },
    unlockShelf: function () {
      tone(587.33, 0.12, 'triangle', 0.12, 0);
      tone(880.0, 0.22, 'sine', 0.14, 0.08);
    },
    coin: function () {
      tone(987.77, 0.08, 'sine', 0.11, 0);
      tone(1318.51, 0.18, 'sine', 0.12, 0.06);
    },
    meow: function () {
      tone(660, 0.14, 'sine', 0.08, 0, 860);
      tone(840, 0.16, 'triangle', 0.07, 0.11, 610);
    },
    levelClear: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      for (var i = 0; i < seq.length; i++) {
        tone(seq[i], 0.26, i === seq.length - 1 ? 'triangle' : 'sine', 0.14, i * 0.075);
      }
    },
    destroy: stopBgmLoop
  };

  global.MochiAudio = api;
})(window);
