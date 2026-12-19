/* HuohuoStudio Web Audio engine for Ramen Cat Bolt: Bento Unpack */
(function (global) {
  'use strict';

  var ctx = null;
  var userMuted = false;
  var hostMuted = false;
  var paused = false;
  var bgmTimer = null;
  var bgmStep = 0;

  var BGM_NOTES = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 659.25, 880.00, 783.99,
    440.00, 523.25, 659.25, 523.25,
    587.33, 659.25, 523.25, 392.00
  ];

  function isMuted() {
    return userMuted || hostMuted || paused;
  }

  function ensureCtx() {
    if (!ctx) {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx && ctx.state === 'suspended' && !paused) {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function playTone(freq, dur, type, vol, slideTo) {
    if (isMuted()) return;
    var c = ensureCtx();
    if (!c) return;
    try {
      var now = c.currentTime;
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
    } catch (e) {}
  }

  function startBgm() {
    if (bgmTimer) return;
    bgmTimer = setInterval(function () {
      if (isMuted() || !ctx || ctx.state !== 'running') return;
      var note = BGM_NOTES[bgmStep % BGM_NOTES.length];
      bgmStep++;
      playTone(note * 0.5, 0.34, 'triangle', 0.028);
      if (bgmStep % 2 === 0) {
        playTone(note, 0.22, 'sine', 0.02);
      }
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
    setMuted: function (m) {
      userMuted = !!m;
    },
    isUserMuted: function () {
      return userMuted;
    },
    setHostMuted: function (m) {
      hostMuted = !!m;
    },
    setPaused: function (p) {
      paused = !!p;
      if (ctx) {
        try {
          if (paused && ctx.state === 'running') ctx.suspend();
          else if (!paused && ctx.state === 'suspended') ctx.resume();
        } catch (e) {}
      }
    },
    playPop: function () {
      playTone(460, 0.09, 'triangle', 0.14, 780);
    },
    playDock: function () {
      playTone(340, 0.08, 'sine', 0.11, 420);
    },
    playBlocked: function () {
      playTone(170, 0.11, 'square', 0.06, 120);
    },
    playPlateFree: function () {
      playTone(392, 0.12, 'triangle', 0.11, 587);
      setTimeout(function () { playTone(587, 0.16, 'sine', 0.10, 784); }, 55);
    },
    playTrayShip: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5];
      seq.forEach(function (n, idx) {
        setTimeout(function () { playTone(n, 0.16, 'triangle', 0.11); }, idx * 55);
      });
    },
    playWin: function () {
      var seq = [523.25, 659.25, 783.99, 880, 1046.5];
      seq.forEach(function (n, idx) {
        setTimeout(function () { playTone(n, 0.24, 'triangle', 0.13); }, idx * 75);
      });
    },
    playFail: function () {
      playTone(330, 0.18, 'sawtooth', 0.07, 260);
      setTimeout(function () { playTone(240, 0.25, 'sawtooth', 0.07, 175); }, 140);
    },
    playCoin: function () {
      playTone(987.77, 0.08, 'sine', 0.11);
      setTimeout(function () { playTone(1318.5, 0.16, 'sine', 0.12); }, 65);
    },
    destroy: stopBgm
  };

  global.BentoAudio = api;
})(window);
