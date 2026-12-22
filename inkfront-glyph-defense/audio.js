/* Inkfront: Glyph Defense - Procedural Pentatonic Guzheng & War-Drum Audio Engine */
(function (global) {
  "use strict";
  var GONG = [0, 2, 4, 7, 9];
  function note(deg, oct) {
    var d = ((deg % 5) + 5) % 5;
    var o = oct + Math.floor(deg / 5);
    return 146.83 * Math.pow(2, GONG[d] / 12 + o);
  }
  function InkAudio() {
    this.ctx = null;
    this.muted = false;
    this.adPaused = false;
    this.started = false;
    this.combo = 0;
    this.lastCombo = 0;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.noiseBuf = null;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.tempo = 0.205;
  }
  InkAudio.prototype.ensure = function () {
    if (this.ctx) return true;
    var AC = (typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext))
      || (typeof wx !== "undefined" && wx.createWebAudioContext ? wx.createWebAudioContext : null);
    if (!AC) return false;
    try {
      var c = this.ctx = (typeof wx !== "undefined" && AC === wx.createWebAudioContext) ? AC() : new AC();
      this.master = c.createGain();
      this.master.gain.value = (this.muted || this.adPaused) ? 0 : 0.88;
      var comp = c.createDynamicsCompressor ? c.createDynamicsCompressor() : null;
      if (comp) {
        comp.threshold.value = -14;
        comp.ratio.value = 4;
        this.master.connect(comp);
        comp.connect(c.destination);
      } else {
        this.master.connect(c.destination);
      }
      this.musicBus = c.createGain();
      this.musicBus.gain.value = 0.48;
      this.musicBus.connect(this.master);
      this.sfxBus = c.createGain();
      this.sfxBus.gain.value = 0.82;
      this.sfxBus.connect(this.master);
      var len = Math.floor(c.sampleRate * 1.5);
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      var d = this.noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return true;
    } catch (e) {
      this.ctx = null;
      return false;
    }
  };
  InkAudio.prototype.unlock = function () {
    if (!this.ensure()) return;
    try {
      if (this.ctx.state === "suspended") this.ctx.resume();
    } catch (e) {}
    if (!this.started) {
      this.started = true;
      this.startMusic();
    }
  };
  InkAudio.prototype._applyGain = function () {
    if (!this.master || !this.ctx) return;
    var val = (this.muted || this.adPaused) ? 0 : 0.88;
    try { this.master.gain.setTargetAtTime(val, this.ctx.currentTime, 0.02); } catch (e) {}
  };
  InkAudio.prototype.setMuted = function (m) {
    this.muted = !!m;
    this._applyGain();
  };
  InkAudio.prototype.toggleMute = function () {
    this.setMuted(!this.muted);
    return this.muted;
  };
  InkAudio.prototype.pauseForAd = function () {
    this.adPaused = true;
    this._applyGain();
  };
  InkAudio.prototype.resumeAfterAd = function () {
    this.adPaused = false;
    this._applyGain();
  };
  InkAudio.prototype.pluck = function (freq, t, vol, bus, dur) {
    if (!this.ctx) return;
    var c = this.ctx;
    dur = dur || 1.4;
    var o = c.createOscillator(); o.type = "triangle"; o.frequency.value = freq;
    var o2 = c.createOscillator(); o2.type = "sine"; o2.frequency.value = freq * 2.003;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.Q.value = 1.1;
    lp.frequency.setValueAtTime(Math.min(8000, freq * 8), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 1.5), t + dur * 0.7);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var g2 = c.createGain(); g2.gain.value = 0.22;
    o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(bus || this.musicBus);
    o.start(t); o.stop(t + dur + 0.05);
    o2.start(t); o2.stop(t + dur + 0.05);
  };
  InkAudio.prototype.drum = function (t, vol, pitch) {
    if (!this.ctx) return;
    var c = this.ctx;
    pitch = pitch || 78;
    var o = c.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(pitch * 1.9, t);
    o.frequency.exponentialRampToValueAtTime(pitch * 0.65, t + 0.16);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    o.connect(g); g.connect(this.sfxBus);
    o.start(t); o.stop(t + 0.4);
  };
  InkAudio.prototype.wood = function (t, vol) {
    if (!this.ctx) return;
    var c = this.ctx;
    var o = c.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(680, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.045);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g); g.connect(this.musicBus);
    o.start(t); o.stop(t + 0.1);
  };
  InkAudio.prototype.noiseBurst = function (t, vol, freq, dur, q) {
    if (!this.ctx || !this.noiseBuf) return;
    var c = this.ctx;
    var n = c.createBufferSource(); n.buffer = this.noiseBuf;
    var bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q || 1.5;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(bp); bp.connect(g); g.connect(this.sfxBus);
    n.start(t); n.stop(t + dur + 0.03);
  };
  InkAudio.prototype.startMusic = function () {
    var self = this;
    if (!this.ctx) return;
    var MELODY = [
      [0, 2, 4, 2, 5, 4, 2, 0],
      [2, 4, 5, 7, 5, 4, 2, 1],
      [0, 2, 3, 5, 4, 2, 0, -1],
      [4, 5, 7, 9, 7, 5, 4, 2]
    ];
    this.nextTime = this.ctx.currentTime + 0.08;
    var tick = function () {
      if (!self.ctx) return;
      while (self.nextTime < self.ctx.currentTime + 0.22) {
        var s = self.step;
        var bar = Math.floor(s / 8) % MELODY.length;
        var beat = s % 8;
        if (!self.muted && !self.adPaused) {
          var deg = MELODY[bar][beat];
          if (beat === 0 || beat === 4) {
            self.drum(self.nextTime, beat === 0 ? 0.26 : 0.16, beat === 0 ? 74 : 92);
            self.pluck(note(deg - 5, 0), self.nextTime, 0.14, self.musicBus, 1.5);
          }
          if (beat === 2 || beat === 6) self.wood(self.nextTime, 0.09);
          if (beat % 2 === 0 || beat === 5 || beat === 7) {
            self.pluck(note(deg, 1), self.nextTime, 0.16, self.musicBus, 1.3);
          }
        }
        self.nextTime += self.tempo;
        self.step++;
      }
    };
    this.timer = setInterval(tick, 75);
  };
  InkAudio.prototype.play = function (type) {
    if (!this.ctx || this.muted || this.adPaused) return;
    var t = this.ctx.currentTime + 0.004;
    if (type === "recruit") {
      this.noiseBurst(t, 0.16, 1200, 0.09, 1.8);
      this.pluck(note(2, 1), t, 0.22, this.sfxBus, 0.6);
    } else if (type === "merge") {
      var now = Date.now();
      this.combo = (now - this.lastCombo < 2600) ? Math.min(7, this.combo + 1) : 0;
      this.lastCombo = now;
      this.drum(t, 0.38, 86 + this.combo * 5);
      this.pluck(note(this.combo, 1), t, 0.28, this.sfxBus, 0.9);
      this.pluck(note(this.combo + 2, 1), t + 0.06, 0.24, this.sfxBus, 0.9);
    } else if (type === "slash") {
      this.noiseBurst(t, 0.12, 2200, 0.07, 1.4);
    } else if (type === "arrow") {
      this.noiseBurst(t, 0.08, 3400, 0.05, 2.2);
    } else if (type === "thrust") {
      this.noiseBurst(t, 0.11, 1800, 0.06, 1.8);
    } else if (type === "charge") {
      this.drum(t, 0.22, 95);
    } else if (type === "crit") {
      this.pluck(note(7, 2), t, 0.24, this.sfxBus, 0.45);
      this.noiseBurst(t, 0.16, 2600, 0.08, 1.6);
    } else if (type === "kill") {
      this.noiseBurst(t, 0.11, 900, 0.09, 1.1);
    } else if (type === "hero") {
      this.drum(t, 0.55, 68);
      this.drum(t + 0.11, 0.48, 78);
      this.drum(t + 0.22, 0.6, 62);
      for (var i = 0; i < 5; i++) this.pluck(note(i * 2, 1), t + i * 0.065, 0.26, this.sfxBus, 1.4);
    } else if (type === "boss") {
      this.drum(t, 0.65, 56);
      this.drum(t + 0.22, 0.65, 52);
    } else if (type === "decree") {
      this.pluck(note(0, 1), t, 0.22, this.sfxBus, 1.0);
      this.pluck(note(4, 1), t + 0.08, 0.24, this.sfxBus, 1.1);
    } else if (type === "gate") {
      this.drum(t, 0.35, 58);
      this.noiseBurst(t, 0.18, 420, 0.12, 1.0);
    } else if (type === "click") {
      this.wood(t, 0.16);
    } else if (type === "fail") {
      this.pluck(note(-2, 1), t, 0.2, this.sfxBus, 0.35);
    }
  };
  global.InkAudio = new InkAudio();
})(typeof GameGlobal !== "undefined" && GameGlobal ? GameGlobal : (typeof window !== "undefined" ? window : globalThis));
