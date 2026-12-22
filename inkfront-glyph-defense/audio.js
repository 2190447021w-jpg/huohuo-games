/* Inkfront: Glyph Defense - Guzheng & War-Drum Audio (pre-rendered MP3 assets in assets/audio) */
(function (global) {
  "use strict";
  var WX = (typeof wx !== "undefined" && wx && typeof wx.createInnerAudioContext === "function" && typeof document === "undefined") ? wx : null;
  var DIR = "assets/audio/";
  var SFX = ["recruit", "merge_0", "merge_1", "merge_2", "merge_3", "merge_4", "merge_5", "merge_6", "merge_7",
    "slash", "arrow", "thrust", "charge", "crit", "kill", "hero", "boss", "decree", "gate", "click", "fail"];

  function makePlayer(src, loop) {
    if (WX) {
      var a = WX.createInnerAudioContext();
      try { a.obeyMuteSwitch = false; } catch (e) {}
      a.src = src; a.loop = !!loop;
      return {
        play: function (restart) { try { if (restart) { try { a.stop(); } catch (e) {} } a.play(); } catch (e) {} },
        pause: function () { try { a.pause(); } catch (e) {} },
        stop: function () { try { a.stop(); } catch (e) {} },
        volume: function (v) { try { a.volume = v; } catch (e) {} }
      };
    }
    if (typeof Audio === "undefined") return null;
    var el = new Audio();
    el.preload = "auto"; el.loop = !!loop; el.src = src;
    return {
      el: el,
      play: function (restart) { try { if (restart) el.currentTime = 0; var p = el.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} },
      pause: function () { try { el.pause(); } catch (e) {} },
      stop: function () { try { el.pause(); el.currentTime = 0; } catch (e) {} },
      volume: function (v) { try { el.volume = v; } catch (e) {} },
      paused: function () { return el.paused; }
    };
  }

  function InkAudio() {
    this.muted = false;
    this.hostMuted = false;
    this.adPaused = false;
    this.started = false;
    this.combo = 0;
    this.lastCombo = 0;
    this.music = null;
    this.bank = {};
    this.loaded = false;
  }
  InkAudio.prototype.ensure = function () {
    if (this.loaded) return true;
    try {
      this.music = makePlayer(DIR + "music-loop.mp3", true);
      for (var i = 0; i < SFX.length; i++) {
        var n = SFX[i];
        this.bank[n] = [makePlayer(DIR + "sfx-" + n + ".mp3", false), makePlayer(DIR + "sfx-" + n + ".mp3", false), makePlayer(DIR + "sfx-" + n + ".mp3", false)];
      }
      this.loaded = true;
      this._applyGain();
      return true;
    } catch (e) { return false; }
  };
  InkAudio.prototype._silent = function () { return this.muted || this.hostMuted || this.adPaused; };
  InkAudio.prototype._applyGain = function () {
    if (!this.loaded) return;
    var silent = this._silent();
    if (this.music) {
      this.music.volume(silent ? 0 : 1);
      if (this.adPaused) this.music.pause();
      else if (this.started) this.music.play(false);
    }
    for (var k in this.bank) for (var j = 0; j < this.bank[k].length; j++) {
      var p = this.bank[k][j]; if (!p) continue;
      p.volume(silent ? 0 : 1);
      if (this.adPaused) p.pause();
    }
  };
  InkAudio.prototype.unlock = function () {
    if (!this.ensure()) return;
    if (!this.started) {
      this.started = true;
      if (!this.adPaused && this.music) this.music.play(false);
    } else if (!this.adPaused && this.music && this.music.paused && this.music.paused()) {
      this.music.play(false);
    }
  };
  InkAudio.prototype.setMuted = function (m) { this.muted = !!m; this._applyGain(); };
  InkAudio.prototype.setHostMuted = function (m) { this.hostMuted = !!m; this._applyGain(); };
  InkAudio.prototype.toggleMute = function () { this.setMuted(!this.muted); return this.muted; };
  InkAudio.prototype.pauseForAd = function () { this.adPaused = true; this._applyGain(); };
  InkAudio.prototype.resumeAfterAd = function () { this.adPaused = false; this._applyGain(); };
  InkAudio.prototype.play = function (type) {
    if (!this.loaded || this._silent()) return;
    var n = type;
    if (type === "merge") {
      var now = Date.now();
      this.combo = (now - this.lastCombo < 2600) ? Math.min(7, this.combo + 1) : 0;
      this.lastCombo = now;
      n = "merge_" + this.combo;
    }
    var arr = this.bank[n];
    if (!arr) return;
    var pick = null;
    for (var i = 0; i < arr.length; i++) { if (arr[i] && arr[i].paused && arr[i].paused()) { pick = arr[i]; break; } }
    if (!pick) { this.rr = ((this.rr || 0) + 1) % arr.length; pick = arr[this.rr]; }
    if (pick) pick.play(true);
  };
  global.InkAudio = new InkAudio();
})(typeof GameGlobal !== "undefined" && GameGlobal ? GameGlobal : (typeof window !== "undefined" ? window : globalThis));
