/*!
 * HuohuoStudio Multi-Platform Ad SDK Adapter  (sdk-adapter.js)
 * Zero dependencies. One API for GamePix v3, Playgama Bridge v2, CrazyGames SDK v3,
 * Poki SDK, GameDistribution SDK, Yandex Games SDK and standalone (itch.io / own site).
 *
 * Usage in the game:
 *   const sdk = window.HuohuoSDK;
 *   sdk.onPause(() => { muteAudio(); pauseLoop(); });
 *   sdk.onResume(() => { restoreAudio(); resumeLoop(); });   // restore respects the player's own mute setting
 *   await sdk.init();
 *   sdk.gameLoadingStart();
 *   ... load assets ...
 *   await sdk.gameLoadingFinished();          // first playable frame is on screen
 *   const save = await sdk.loadData();
 *   sdk.gameplayStart();
 *   await sdk.showInterstitial('level_end');  // natural break only
 *   const { rewarded } = await sdk.showRewarded('hint');  // only after the player taps a "watch ad" button
 *   if (rewarded) giveReward();
 *   sdk.happyTime();
 *   await sdk.saveData(save);
 *
 * Build target: window.HUOHUO_TARGET is injected by build-targets.mjs.
 * Without it the adapter auto-detects which platform globals exist.
 * Debug overlay: add ?huohuo_debug=1 to the URL.
 */
(function (global) {
  'use strict';

  var TARGETS = ['gamepix', 'playgama', 'crazygames', 'poki', 'gamedistribution', 'yandex', 'standalone'];
  var SAVE_KEY_DEFAULT = 'huohuo_save';
  var AD_TIMEOUT_MS = 120000;
  var INIT_TIMEOUT_MS = 8000;

  var state = {
    target: null,
    ready: false,
    loaded: false,
    playing: false,
    adActive: false,
    paused: false,
    hostMuted: false,
    pauseCbs: [],
    resumeCbs: [],
    muteCbs: [],
    initPromise: null,
    platform: {},          // platform handles (ysdk, yandex player, ...)
    lastInterstitialAt: 0,
    saveKey: SAVE_KEY_DEFAULT,
    log: []
  };

  function log() {
    var args = Array.prototype.slice.call(arguments);
    state.log.push([Date.now()].concat(args.map(String)));
    if (state.log.length > 200) state.log.shift();
    if (debugEnabled()) { try { console.log.apply(console, ['[HuohuoSDK]'].concat(args)); } catch (e) {} }
    renderDebug();
  }

  function debugEnabled() {
    try { return /[?&]huohuo_debug=1/.test(global.location.search); } catch (e) { return false; }
  }

  function withTimeout(p, ms, fallback) {
    return new Promise(function (resolve) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; log('timeout after', ms, 'ms'); resolve(fallback); } }, ms);
      Promise.resolve(p).then(function (v) { if (!done) { done = true; clearTimeout(t); resolve(v); } },
        function (e) { if (!done) { done = true; clearTimeout(t); log('error', e && e.message ? e.message : e); resolve(fallback); } });
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { resolve(true); };
      s.onerror = function () { reject(new Error('failed to load ' + src)); };
      (document.head || document.documentElement).appendChild(s);
    });
  }

  function safe(fn) { try { return fn(); } catch (e) { log('caught', e && e.message ? e.message : e); return undefined; } }

  // ---------------------------------------------------------------- pause / mute fan-out
  function emitPause(reason) {
    if (state.paused) return;            // idempotent: platforms may fire pause twice
    state.paused = true;
    log('pause', reason || '');
    state.pauseCbs.forEach(function (cb) { safe(cb); });
  }
  function emitResume(reason) {
    if (!state.paused) return;
    if (state.adActive) return;          // wait until the ad really ended
    state.paused = false;
    log('resume', reason || '');
    state.resumeCbs.forEach(function (cb) { safe(cb); });
  }
  function emitHostMute(muted) {
    state.hostMuted = !!muted;
    state.muteCbs.forEach(function (cb) { safe(function () { cb(state.hostMuted); }); });
  }

  function detectTarget() {
    var t = global.HUOHUO_TARGET;
    if (t && TARGETS.indexOf(t) >= 0) return t;
    if (global.GamePix) return 'gamepix';
    if (global.bridge) return 'playgama';
    if (global.CrazyGames) return 'crazygames';
    if (global.PokiSDK) return 'poki';
    if (global.GD_OPTIONS || global.gdsdk) return 'gamedistribution';
    if (global.YaGames) return 'yandex';
    return 'standalone';
  }

  // ---------------------------------------------------------------- localStorage helpers
  function lsGet(key) {
    try { var v = global.localStorage.getItem(key); return v == null ? null : JSON.parse(v); } catch (e) { return null; }
  }
  function lsSet(key, value) {
    try { global.localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- platform drivers
  var drivers = {};

  // ---- standalone (itch.io / own website): localStorage only, simulated rewarded ad for testing
  drivers.standalone = {
    init: function () { return Promise.resolve(); },
    loadingStart: function () {},
    loadingFinished: function () { return Promise.resolve(); },
    gameplayStart: function () {},
    gameplayStop: function () {},
    interstitial: function () { return Promise.resolve({ shown: false, reason: 'standalone' }); },
    rewarded: function () { return simulateRewarded(); },
    happyTime: function () {},
    save: function (k, v) { return Promise.resolve(lsSet(k, v)); },
    load: function (k) { return Promise.resolve(lsGet(k)); }
  };

  function simulateRewarded() {
    // Local / itch.io: no ad network. Show a short fake "ad" so the reward flow can be tested.
    // Never grants a reward on real platforms.
    return new Promise(function (resolve) {
      var box = document.createElement('div');
      box.setAttribute('data-huohuo-fake-ad', '1');
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(8,10,12,.94);color:#f7eddf;display:flex;flex-direction:column;align-items:center;justify-content:center;font:16px system-ui,sans-serif;text-align:center;padding:24px';
      var left = 3;
      box.innerHTML = '<div style="font-size:13px;letter-spacing:.2em;opacity:.7">TEST AD (local only)</div>' +
        '<div data-count style="font-size:48px;margin:12px 0">3</div>' +
        '<div style="opacity:.8">Rewarded video placeholder</div>';
      document.body.appendChild(box);
      emitPause('fake-ad');
      var iv = setInterval(function () {
        left--;
        var c = box.querySelector('[data-count]');
        if (c) c.textContent = String(Math.max(left, 0));
        if (left <= 0) {
          clearInterval(iv);
          box.remove();
          state.adActive = false;
          emitResume('fake-ad');
          resolve({ rewarded: true, simulated: true });
        }
      }, 1000);
    });
  }

  // ---- GamePix SDK v3 (https://partners.gamepix.com/sdk/doc/javascript)
  drivers.gamepix = {
    init: function () {
      var G = global.GamePix;
      if (!G) return Promise.resolve();
      safe(function () {
        G.events.on('pause', function () { emitPause('gamepix'); });
        G.events.on('resume', function () { emitResume('gamepix'); });
      });
      return Promise.resolve();
    },
    loadingStart: function () { safe(function () { if (global.GamePix) GamePix.lifecycle.loading(0); }); },
    loadingProgress: function (p) { safe(function () { if (global.GamePix) GamePix.lifecycle.loading(Math.round(p)); }); },
    loadingFinished: function () {
      if (!global.GamePix) return Promise.resolve();
      return withTimeout(GamePix.lifecycle.loaded(), 6000, null);
    },
    gameplayStart: function () { safe(function () { if (global.GamePix && !state.platform.gpStarted) { state.platform.gpStarted = true; GamePix.lifecycle.gameStart(); } }); },
    gameplayStop: function () {},
    interstitial: function () {
      if (!global.GamePix) return Promise.resolve({ shown: false });
      return withTimeout(GamePix.ads.interstitial().then(function (r) { return { shown: !!(r && r.success), raw: r }; }), AD_TIMEOUT_MS, { shown: false });
    },
    rewarded: function () {
      if (!global.GamePix) return Promise.resolve({ rewarded: false });
      return withTimeout(GamePix.ads.reward().then(function (r) { return { rewarded: !!(r && r.success), raw: r }; }), AD_TIMEOUT_MS, { rewarded: false });
    },
    happyTime: function (type) { safe(function () { if (global.GamePix) GamePix.happyMoment(type || undefined); }); },
    // GamePix syncs localStorage to the cloud automatically.
    save: function (k, v) { return Promise.resolve(lsSet(k, v)); },
    load: function (k) { return Promise.resolve(lsGet(k)); }
  };

  // ---- Playgama Bridge v2 (>= 2.2.0; https://wiki.playgama.com/playgama/bridge-sdk)
  // Loaded from https://bridge.playgama.com/v2/stable/playgama-bridge.js (injected by build-targets.mjs).
  // v2 keeps window.bridge, initialize(), platform.sendMessage/on, advertisement and storage(key) calls of v1.
  drivers.playgama = {
    init: function () {
      var b = global.bridge;
      if (!b) return Promise.resolve();
      return withTimeout(Promise.resolve().then(function () { return b.initialize(); }), INIT_TIMEOUT_MS, null).then(function () {
        safe(function () {
          b.platform.on('pause_state_changed', function (isPaused) { if (isPaused) emitPause('playgama'); else emitResume('playgama'); });
          b.platform.on('audio_state_changed', function (isEnabled) { emitHostMute(!isEnabled); });
          if (b.platform.isAudioEnabled === false) emitHostMute(true);
        });
      });
    },
    loadingStart: function () { safe(function () { if (global.bridge && bridge.setGameLoadingProgress) bridge.setGameLoadingProgress(0); }); },
    loadingProgress: function (p) {
      safe(function () {
        if (!global.bridge || !bridge.setGameLoadingProgress) return;
        var pct = Number(p);
        if (!isFinite(pct)) return;
        if (pct <= 1) pct = pct * 100;       // accept 0..1 or 0..100
        bridge.setGameLoadingProgress(Math.max(0, Math.min(100, Math.round(pct))));
      });
    },
    loadingFinished: function () {
      safe(function () {
        if (!global.bridge) return;
        if (bridge.setGameLoadingProgress) bridge.setGameLoadingProgress(100);
        bridge.platform.sendMessage('game_ready');
      });
      return Promise.resolve();
    },
    gameplayStart: function () { safe(function () { if (global.bridge) bridge.platform.sendMessage('gameplay_started'); }); },
    gameplayStop: function () { safe(function () { if (global.bridge) bridge.platform.sendMessage('gameplay_stopped'); }); },
    interstitial: function (placement) {
      var b = global.bridge;
      if (!b) return Promise.resolve({ shown: false });
      return new Promise(function (resolve) {
        var opened = false, finished = false;
        function done(shown) { if (finished) return; finished = true; resolve({ shown: shown }); }
        safe(function () {
          b.advertisement.on('interstitial_state_changed', function (s) {
            if (s === 'opened') opened = true;
            if (s === 'closed') done(opened);
            if (s === 'failed') done(false);
          });
          if (placement) b.advertisement.showInterstitial(String(placement)); else b.advertisement.showInterstitial();
        });
        setTimeout(function () { done(opened); }, AD_TIMEOUT_MS);
        // Bridge may skip silently (min delay). If nothing opens within 4s, continue.
        setTimeout(function () { if (!opened) done(false); }, 4000);
      });
    },
    rewarded: function (placement) {
      var b = global.bridge;
      if (!b) return Promise.resolve({ rewarded: false });
      return new Promise(function (resolve) {
        var got = false, finished = false;
        function done() { if (finished) return; finished = true; resolve({ rewarded: got }); }
        safe(function () {
          b.advertisement.on('rewarded_state_changed', function (s) {
            if (s === 'rewarded') got = true;          // grant ONLY on 'rewarded'
            if (s === 'closed') setTimeout(done, 50);  // 'rewarded' may arrive just before/after 'closed'
            if (s === 'failed') done();
          });
          if (placement) b.advertisement.showRewarded(String(placement)); else b.advertisement.showRewarded();
        });
        setTimeout(done, AD_TIMEOUT_MS);
      });
    },
    happyTime: function () {},
    // v2 storage: storage type removed, Bridge picks cloud/local automatically; get(key) resolves to the value (or null).
    save: function (k, v) {
      var b = global.bridge;
      lsSet(k, v);
      if (!b) return Promise.resolve(true);
      return withTimeout(Promise.resolve().then(function () { return b.storage.set(k, JSON.stringify(v)); }).then(function () { return true; }), 5000, true);
    },
    load: function (k) {
      var b = global.bridge;
      if (!b) return Promise.resolve(lsGet(k));
      return withTimeout(Promise.resolve().then(function () { return b.storage.get(k); }).then(function (d) {
        if (d == null) return lsGet(k);
        try { return typeof d === 'string' ? JSON.parse(d) : d; } catch (e) { return lsGet(k); }
      }), 5000, lsGet(k));
    }
  };

  // ---- CrazyGames SDK v3 (https://docs.crazygames.com/sdk/intro/)
  drivers.crazygames = {
    init: function () {
      var C = global.CrazyGames && global.CrazyGames.SDK;
      if (!C) return Promise.resolve();
      return withTimeout(C.init(), INIT_TIMEOUT_MS, null).then(function () {
        safe(function () {
          if (C.game.settings && C.game.settings.muteAudio) emitHostMute(true);
          if (C.game.addSettingsChangeListener) C.game.addSettingsChangeListener(function (s) { emitHostMute(!!(s && s.muteAudio)); });
        });
      });
    },
    loadingStart: function () { safe(function () { CrazyGames.SDK.game.loadingStart(); }); },
    loadingFinished: function () { safe(function () { CrazyGames.SDK.game.loadingStop(); }); return Promise.resolve(); },
    gameplayStart: function () { safe(function () { CrazyGames.SDK.game.gameplayStart(); }); },
    gameplayStop: function () { safe(function () { CrazyGames.SDK.game.gameplayStop(); }); },
    interstitial: function () { return crazyAd('midgame').then(function (ok) { return { shown: ok }; }); },
    rewarded: function () { return crazyAd('rewarded').then(function (ok) { return { rewarded: ok }; }); },
    happyTime: function () { safe(function () { CrazyGames.SDK.game.happytime(); }); },
    save: function (k, v) {
      var ok = safe(function () { CrazyGames.SDK.data.setItem(k, JSON.stringify(v)); return true; });
      if (!ok) lsSet(k, v);
      return Promise.resolve(true);
    },
    load: function (k) {
      var v = safe(function () { return CrazyGames.SDK.data.getItem(k); });
      if (v == null) return Promise.resolve(lsGet(k));
      try { return Promise.resolve(JSON.parse(v)); } catch (e) { return Promise.resolve(lsGet(k)); }
    }
  };
  function crazyAd(type) {
    if (!(global.CrazyGames && global.CrazyGames.SDK)) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var finished = false;
      function done(ok) { if (finished) return; finished = true; state.adActive = false; emitResume('crazygames'); resolve(ok); }
      try {
        CrazyGames.SDK.ad.requestAd(type, {
          adStarted: function () { state.adActive = true; emitPause('crazygames'); },
          adFinished: function () { done(true); },
          adError: function () { done(false); }
        });
      } catch (e) { done(false); }
      setTimeout(function () { done(false); }, AD_TIMEOUT_MS);
    });
  }

  // ---- Poki SDK (https://game-cdn.poki.com/scripts/v2/poki-sdk.js)
  drivers.poki = {
    init: function () {
      if (!global.PokiSDK) return Promise.resolve();
      return withTimeout(PokiSDK.init(), INIT_TIMEOUT_MS, null);
    },
    loadingStart: function () { safe(function () { if (PokiSDK.gameLoadingStart) PokiSDK.gameLoadingStart(); }); },
    loadingFinished: function () { safe(function () { PokiSDK.gameLoadingFinished(); }); return Promise.resolve(); },
    gameplayStart: function () { safe(function () { PokiSDK.gameplayStart(); }); },
    gameplayStop: function () { safe(function () { PokiSDK.gameplayStop(); }); },
    interstitial: function () {
      if (!global.PokiSDK) return Promise.resolve({ shown: false });
      state.adActive = true; emitPause('poki');
      return withTimeout(PokiSDK.commercialBreak(function () { emitPause('poki-ad'); }).then(function () { return { shown: true }; }), AD_TIMEOUT_MS, { shown: false })
        .then(function (r) { state.adActive = false; emitResume('poki'); return r; });
    },
    rewarded: function () {
      if (!global.PokiSDK) return Promise.resolve({ rewarded: false });
      state.adActive = true; emitPause('poki');
      return withTimeout(PokiSDK.rewardedBreak(function () { emitPause('poki-ad'); }).then(function (ok) { return { rewarded: ok === true }; }), AD_TIMEOUT_MS, { rewarded: false })
        .then(function (r) { state.adActive = false; emitResume('poki'); return r; });
    },
    happyTime: function (t) { safe(function () { if (PokiSDK.happyTime) PokiSDK.happyTime(typeof t === 'number' ? t : 1); }); },
    save: function (k, v) { return Promise.resolve(lsSet(k, v)); },
    load: function (k) { return Promise.resolve(lsGet(k)); }
  };

  // ---- GameDistribution SDK (https://github.com/GameDistribution/GD-HTML5/wiki)
  drivers.gamedistribution = {
    init: function () {
      var opts = global.GD_OPTIONS || (global.GD_OPTIONS = {});
      var prev = opts.onEvent;
      state.platform.gdRewardFlag = false;
      opts.onEvent = function (ev) {
        safe(function () { if (typeof prev === 'function') prev(ev); });
        var name = ev && ev.name;
        log('gd event', name);
        if (name === 'SDK_GAME_PAUSE') { state.adActive = true; emitPause('gd'); }
        if (name === 'SDK_GAME_START') { state.adActive = false; emitResume('gd'); if (state.platform.gdWait) state.platform.gdWait('start'); }
        if (name === 'SDK_REWARDED_WATCH_COMPLETE') { state.platform.gdRewardFlag = true; }
      };
      // If the build did not include the SDK tag, load it now (GD_OPTIONS must exist first).
      if (!document.getElementById('gamedistribution-jssdk') && !global.gdsdk) {
        return withTimeout(loadScript('https://html5.api.gamedistribution.com/main.min.js'), INIT_TIMEOUT_MS, null);
      }
      return Promise.resolve();
    },
    loadingStart: function () {},
    loadingFinished: function () {
      safe(function () { if (global.gdsdk && gdsdk.preloadAd) gdsdk.preloadAd('rewarded').catch(function () {}); });
      return Promise.resolve();
    },
    gameplayStart: function () {},
    gameplayStop: function () {},
    interstitial: function () { return gdShow(undefined).then(function () { return { shown: true }; }); },
    rewarded: function () {
      state.platform.gdRewardFlag = false;
      return gdShow('rewarded').then(function (ok) { return { rewarded: !!(ok && state.platform.gdRewardFlag) }; });
    },
    happyTime: function () {},
    save: function (k, v) { return Promise.resolve(lsSet(k, v)); },
    load: function (k) { return Promise.resolve(lsGet(k)); }
  };
  function gdShow(kind) {
    if (!(global.gdsdk && typeof gdsdk.showAd === 'function')) return Promise.resolve(false);
    return new Promise(function (resolve) {
      var finished = false;
      function done(ok) { if (finished) return; finished = true; state.platform.gdWait = null; state.adActive = false; emitResume('gd'); resolve(ok); }
      state.platform.gdWait = function () { done(true); };
      try {
        var p = kind ? gdsdk.showAd(kind) : gdsdk.showAd();
        Promise.resolve(p).then(function () { setTimeout(function () { done(true); }, 50); }, function () { done(false); });
      } catch (e) { done(false); }
      setTimeout(function () { done(false); }, AD_TIMEOUT_MS);
    });
  }

  // ---- Yandex Games SDK (loaded via /sdk.js on Yandex hosting)
  drivers.yandex = {
    init: function () {
      if (!global.YaGames) return Promise.resolve();
      return withTimeout(YaGames.init(), INIT_TIMEOUT_MS, null).then(function (ysdk) {
        state.platform.ysdk = ysdk;
        if (!ysdk) return null;
        safe(function () {
          ysdk.on('game_api_pause', function () { emitPause('yandex'); });
          ysdk.on('game_api_resume', function () { emitResume('yandex'); });
        });
        return withTimeout(ysdk.getPlayer().then(function (p) { state.platform.yplayer = p; }), 5000, null);
      });
    },
    loadingStart: function () {},
    loadingFinished: function () { safe(function () { var y = state.platform.ysdk; if (y && y.features && y.features.LoadingAPI) y.features.LoadingAPI.ready(); }); return Promise.resolve(); },
    gameplayStart: function () { safe(function () { var y = state.platform.ysdk; if (y && y.features && y.features.GameplayAPI) y.features.GameplayAPI.start(); }); },
    gameplayStop: function () { safe(function () { var y = state.platform.ysdk; if (y && y.features && y.features.GameplayAPI) y.features.GameplayAPI.stop(); }); },
    interstitial: function () {
      var y = state.platform.ysdk;
      if (!y) return Promise.resolve({ shown: false });
      return new Promise(function (resolve) {
        var fin = false;
        function done(shown) { if (fin) return; fin = true; state.adActive = false; emitResume('yandex'); resolve({ shown: !!shown }); }
        try {
          y.adv.showFullscreenAdv({ callbacks: {
            onOpen: function () { state.adActive = true; emitPause('yandex'); },
            onClose: function (wasShown) { done(wasShown); },
            onError: function () { done(false); }
          } });
        } catch (e) { done(false); }
        setTimeout(function () { done(false); }, AD_TIMEOUT_MS);
      });
    },
    rewarded: function () {
      var y = state.platform.ysdk;
      if (!y) return Promise.resolve({ rewarded: false });
      return new Promise(function (resolve) {
        var got = false, fin = false;
        function done() { if (fin) return; fin = true; state.adActive = false; emitResume('yandex'); resolve({ rewarded: got }); }
        try {
          y.adv.showRewardedVideo({ callbacks: {
            onOpen: function () { state.adActive = true; emitPause('yandex'); },
            onRewarded: function () { got = true; },
            onClose: function () { done(); },
            onError: function () { got = false; done(); }
          } });
        } catch (e) { done(); }
        setTimeout(function () { done(); }, AD_TIMEOUT_MS);
      });
    },
    happyTime: function () {},
    save: function (k, v) {
      lsSet(k, v);
      var p = state.platform.yplayer;
      if (!p) return Promise.resolve(true);
      var obj = {}; obj[k] = v;
      return withTimeout(p.setData(obj, true).then(function () { return true; }), 5000, true);
    },
    load: function (k) {
      var p = state.platform.yplayer;
      if (!p) return Promise.resolve(lsGet(k));
      return withTimeout(p.getData([k]).then(function (d) { return d && d[k] != null ? d[k] : lsGet(k); }), 5000, lsGet(k));
    }
  };

  // ---------------------------------------------------------------- public API
  function driver() { return drivers[state.target] || drivers.standalone; }

  var api = {
    version: '1.0.0',
    get target() { return state.target; },
    get isAdActive() { return state.adActive; },
    get hostMuted() { return state.hostMuted; },

    /** Register callbacks. Pause handlers must mute audio and pause the loop; resume restores audio only if the player did not mute it. */
    onPause: function (cb) { if (typeof cb === 'function') state.pauseCbs.push(cb); return api; },
    onResume: function (cb) { if (typeof cb === 'function') state.resumeCbs.push(cb); return api; },
    /** Host-level mute (e.g. CrazyGames / Playgama mute setting). cb(muted:boolean). */
    onHostMute: function (cb) { if (typeof cb === 'function') { state.muteCbs.push(cb); if (state.hostMuted) safe(function () { cb(true); }); } return api; },

    setSaveKey: function (k) { if (k) state.saveKey = String(k); return api; },

    init: function (opts) {
      if (state.initPromise) return state.initPromise;
      opts = opts || {};
      if (opts.saveKey) state.saveKey = String(opts.saveKey);
      state.target = opts.target || detectTarget();
      log('init target =', state.target);
      state.initPromise = Promise.resolve().then(function () { return driver().init(); }).catch(function (e) { log('init failed', e); }).then(function () {
        state.ready = true;
        // Tab hidden => pause, visible => resume (never during an ad).
        document.addEventListener('visibilitychange', function () {
          if (document.hidden) emitPause('hidden'); else emitResume('visible');
        });
        return { target: state.target };
      });
      return state.initPromise;
    },

    gameLoadingStart: function () { safe(function () { driver().loadingStart(); }); },
    loadingProgress: function (p) { safe(function () { if (driver().loadingProgress) driver().loadingProgress(p); }); },
    gameLoadingFinished: function () {
      if (state.loaded) return Promise.resolve();
      state.loaded = true;
      return Promise.resolve().then(function () { return driver().loadingFinished(); }).catch(function () {});
    },
    gameplayStart: function () { if (state.playing) return; state.playing = true; safe(function () { driver().gameplayStart(); }); },
    gameplayStop: function () { if (!state.playing) return; state.playing = false; safe(function () { driver().gameplayStop(); }); },

    /** Interstitial at a natural break. Resolves {shown:boolean}. Never rejects. Optional minGapMs guards against too-frequent calls. */
    showInterstitial: function (placement, options) {
      options = options || {};
      var gap = options.minGapMs == null ? 60000 : options.minGapMs;
      if (state.adActive) return Promise.resolve({ shown: false, reason: 'busy' });
      if (Date.now() - state.lastInterstitialAt < gap) return Promise.resolve({ shown: false, reason: 'cooldown' });
      state.lastInterstitialAt = Date.now();
      var wasPlaying = state.playing;
      if (wasPlaying) api.gameplayStop();
      state.adActive = true;
      emitPause('interstitial');
      log('interstitial', placement || '');
      return Promise.resolve().then(function () { return driver().interstitial(placement); })
        .catch(function () { return { shown: false }; })
        .then(function (r) {
          state.adActive = false;
          emitResume('interstitial');
          if (wasPlaying) api.gameplayStart();
          return r || { shown: false };
        });
    },

    /** Rewarded ad after an explicit player tap. Resolves {rewarded:boolean}. Grant the reward only if rewarded === true. */
    showRewarded: function (placement) {
      if (state.adActive) return Promise.resolve({ rewarded: false, reason: 'busy' });
      var wasPlaying = state.playing;
      if (wasPlaying) api.gameplayStop();
      state.adActive = true;
      emitPause('rewarded');
      log('rewarded', placement || '');
      return Promise.resolve().then(function () { return driver().rewarded(placement); })
        .catch(function () { return { rewarded: false }; })
        .then(function (r) {
          state.adActive = false;
          emitResume('rewarded');
          state.lastInterstitialAt = Date.now();   // a rewarded view resets the interstitial cooldown
          if (wasPlaying) api.gameplayStart();
          r = r || { rewarded: false };
          r.rewarded = r.rewarded === true;
          return r;
        });
    },

    happyTime: function (type) { safe(function () { driver().happyTime(type); }); },

    saveData: function (data, key) {
      var k = key || state.saveKey;
      return Promise.resolve().then(function () { return driver().save(k, data); }).catch(function () { return lsSet(k, data); });
    },
    loadData: function (key) {
      var k = key || state.saveKey;
      return Promise.resolve().then(function () { return driver().load(k); }).catch(function () { return lsGet(k); });
    },

    getLog: function () { return state.log.slice(); }
  };

  // ---------------------------------------------------------------- debug overlay
  var dbgEl = null;
  function renderDebug() {
    if (!debugEnabled() || !document.body) return;
    if (!dbgEl) {
      dbgEl = document.createElement('pre');
      dbgEl.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:2147483647;max-width:60vw;max-height:30vh;overflow:auto;background:rgba(0,0,0,.7);color:#9f9;font:11px monospace;margin:0;padding:4px;pointer-events:none';
      document.body.appendChild(dbgEl);
    }
    dbgEl.textContent = state.log.slice(-8).map(function (l) { return l.slice(1).join(' '); }).join('\n');
  }

  global.HuohuoSDK = api;
})(window);
