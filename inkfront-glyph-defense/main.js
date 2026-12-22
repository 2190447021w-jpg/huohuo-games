/* Inkfront: Glyph Defense - platform layer, input, boot (web + WeChat mini game) */
(function (global) {
"use strict";
const Ink = global.Ink;
const WX = (typeof wx !== "undefined" && wx && typeof wx.createCanvas === "function") ? wx : null;
const IS_WX = !!WX && typeof document === "undefined";
const G = (typeof GameGlobal !== "undefined" && GameGlobal) ? GameGlobal : global;

// ---------------- 平台层 ----------------
let mainCanvas = null;
const SAVE_KEY = "inkfront_save_v1";
// Playgama: progress is stored only through Bridge storage (kept in memory here, written through HuohuoSDK).
const BRIDGE_STORE = { on: false, mem: {} };
const P = Ink.P = {
  isWx: IS_WX,
  makeCanvas(w, h) {
    let c;
    if (IS_WX) c = WX.createCanvas();
    else c = document.createElement("canvas");
    c.width = w; c.height = h; return c;
  },
  makeImage() {
    if (IS_WX && WX.createImage) return WX.createImage();
    return new Image();
  },
  storageGet(k) {
    if (BRIDGE_STORE.on) { const v = BRIDGE_STORE.mem[k]; return v == null ? null : JSON.parse(JSON.stringify(v)); }
    try {
      if (IS_WX) { const v = WX.getStorageSync(k); return v === "" || v == null ? null : (typeof v === "string" ? JSON.parse(v) : v); }
      const s = localStorage.getItem(k); return s == null ? null : JSON.parse(s);
    } catch (e) { return null; }
  },
  storageSet(k, v) {
    if (BRIDGE_STORE.on) {
      const copy = JSON.parse(JSON.stringify(v));
      BRIDGE_STORE.mem[k] = copy;
      try { const sdk = G.HuohuoSDK; if (sdk && sdk.saveData) Promise.resolve(sdk.saveData(copy, k)).catch(() => {}); } catch (e) {}
      return;
    }
    try {
      if (IS_WX) { WX.setStorageSync(k, v); return; }
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
  raf(cb) {
    if (IS_WX && mainCanvas && mainCanvas.requestAnimationFrame) return mainCanvas.requestAnimationFrame(cb);
    if (typeof requestAnimationFrame === "function") return requestAnimationFrame(cb);
    return setTimeout(() => cb(Date.now()), 16);
  },
  now() { return (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now(); },
  viewport() {
    try {
      if (IS_WX) {
        const s = WX.getWindowInfo ? WX.getWindowInfo() : WX.getSystemInfoSync();
        return { w: s.windowWidth, h: s.windowHeight, dpr: s.pixelRatio || 1 };
      }
    } catch (e) {}
    if (typeof window !== "undefined") return { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 };
    return { w: 390, h: 844, dpr: 2 };
  },
};

// ---------------- 语言 ----------------
function detectLang() {
  if (G.INKFRONT_FORCE_LANG) return G.INKFRONT_FORCE_LANG;
  try {
    if (!IS_WX && typeof location !== "undefined") {
      const m = /[?&]lang=(zh|en)/.exec(location.search || "");
      if (m) return m[1];
    }
  } catch (e) {}
  return G.INKFRONT_LANG === "zh" ? "zh" : "en";
}
Ink.lang = detectLang();

// ---------------- 音频映射 ----------------
const rawAudio = G.InkAudio;
const SFX_MAP = { brush: "recruit", place: "click", deny: "fail", bow: "arrow", hoof: "charge", seal: "decree", pick: "merge", hit: "kill" };
Ink.audio = {
  get muted() { return rawAudio ? rawAudio.muted : false; },
  get started() { return rawAudio ? rawAudio.started : false; },
  unlock() { try { rawAudio && rawAudio.unlock(); } catch (e) {} },
  toggleMute() { try { rawAudio && rawAudio.toggleMute(); Ink.E.Save.muted = rawAudio.muted; Ink.E.writeSave(); } catch (e) {} },
  sfx(name, opt) {
    if (!rawAudio) return;
    try {
      let n = SFX_MAP[name] || name;
      if (name === "hit" && Math.random() > 0.35) return; // 受击音效限频
      rawAudio.play(n);
    } catch (e) {}
  },
};

// ---------------- SDK / 激励视频 ----------------
const SDK = G.HuohuoSDK || null;
Ink.showRewarded = function (placement) {
  if (SDK && SDK.showRewarded) {
    try { rawAudio && rawAudio.pauseForAd && rawAudio.pauseForAd(); } catch (e) {}
    return Promise.resolve(SDK.showRewarded(placement)).then(r => {
      try { rawAudio && rawAudio.resumeAfterAd && rawAudio.resumeAfterAd(); } catch (e) {}
      return !!(r && (r.rewarded === true || r === true));
    }).catch(() => false);
  }
  return Promise.resolve(true);
};
// Platform pause / resume / host mute (tab hidden, platform mute, ads).
Ink.sysPaused = false;
Ink.hostMuted = false;
function applyAudioGate() {
  try {
    if (!rawAudio) return;
    if (rawAudio.setHostMuted) rawAudio.setHostMuted(Ink.hostMuted);
    if (Ink.sysPaused) rawAudio.pauseForAd && rawAudio.pauseForAd();
    else rawAudio.resumeAfterAd && rawAudio.resumeAfterAd();
  } catch (e) {}
}
if (SDK) {
  try {
    SDK.onPause && SDK.onPause(() => { Ink.sysPaused = true; applyAudioGate(); });
    SDK.onResume && SDK.onResume(() => { Ink.sysPaused = false; applyAudioGate(); });
    SDK.onHostMute && SDK.onHostMute(m => { Ink.hostMuted = !!m; applyAudioGate(); });
  } catch (e) {}
}
// Interstitial at a natural break (Playgama only). Frequency is left to the Bridge: no cooldown in the game or adapter call.
Ink.naturalBreak = function (placement) {
  try {
    if (!SDK || SDK.target !== "playgama" || !SDK.showInterstitial) return Promise.resolve(null);
    return Promise.resolve(SDK.showInterstitial(placement, { minGapMs: 0 })).catch(() => null);
  } catch (e) { return Promise.resolve(null); }
};
// Platforms without an ad network (itch.io, studio site): rewards are granted directly, buttons do not mention ads.
Ink.noAdNetwork = function () {
  try {
    if (IS_WX) return false;
    if (!SDK) return true;
    const t = SDK.target || G.HUOHUO_TARGET || null;
    if (!t) return true; // adapter not initialized yet and no platform injected: local / studio site
    return t === "standalone";
  } catch (e) { return false; }
};
Ink.sdkGameplay = function (on) { try { if (SDK) { if (on && SDK.gameplayStart) SDK.gameplayStart(); if (!on && SDK.gameplayStop) SDK.gameplayStop(); } } catch (e) {} };

// ---------------- 画布 ----------------
const LW = 390, LH = 844;
if (IS_WX) mainCanvas = WX.createCanvas();
else mainCanvas = document.getElementById("cv");
const ctx = mainCanvas.getContext("2d", { alpha: false });
let view = { scale: 1, ox: 0, oy: 0, dpr: 1 };
function resize() {
  const vp = P.viewport();
  const dpr = Math.min(2, vp.dpr || 1);
  mainCanvas.width = Math.round(vp.w * dpr); mainCanvas.height = Math.round(vp.h * dpr);
  if (!IS_WX && mainCanvas.style) { mainCanvas.style.width = vp.w + "px"; mainCanvas.style.height = vp.h + "px"; }
  const scale = Math.min(vp.w / LW, vp.h / LH);
  view = { scale, ox: (vp.w - LW * scale) / 2, oy: (vp.h - LH * scale) / 2, dpr };
}
if (!IS_WX && typeof window !== "undefined") window.addEventListener("resize", resize);

// ---------------- 资源 ----------------
const IMG = Ink.IMG = {};
const ASSETS = {
  bg: "assets/img/bg-battlefield.jpg",
  blade: "assets/img/emblem-blade.jpg", bow: "assets/img/emblem-bow.jpg", drum: "assets/img/emblem-drum.jpg",
  spear: "assets/img/emblem-spear.jpg", cavalry: "assets/img/emblem-cavalry.jpg", banner: "assets/img/emblem-banner.jpg",
  infantry: "assets/img/enemy-infantry.png", shield: "assets/img/enemy-shield.png",
  cavalryE: "assets/img/enemy-cavalry.png", boss: "assets/img/enemy-boss.png",
};
let assetsReady = false;
function loadImages() {
  return Promise.all(Object.keys(ASSETS).map(k => new Promise(res => {
    const im = P.makeImage();
    im.onload = () => { IMG[k === "cavalryE" ? "enemyCavalry" : k] = im; res(); };
    im.onerror = () => res();
    im.src = ASSETS[k];
  }))).then(() => { if (IMG.enemyCavalry) IMG.cavalryEnemy = IMG.enemyCavalry; });
}
function loadFonts() {
  if (IS_WX) {
    try { if (WX.loadFont) { WX.loadFont("assets/fonts/brush-subset.ttf"); WX.loadFont("assets/fonts/serif-subset.ttf"); WX.loadFont("assets/fonts/latin-subset.ttf"); } } catch (e) {}
    return Promise.resolve();
  }
  if (typeof document === "undefined" || !document.fonts) return Promise.resolve();
  return Promise.all([
    document.fonts.load('40px "InkBrush"', "墨阵文字守城刀枪弓骑INKFRONT"),
    document.fonts.load('700 20px "InkSerif"', "征兵粮草Recruit"),
    document.fonts.load('800 40px "InkLatin"', "INKFRONT"),
  ]).catch(() => {});
}

const E = Ink.E, S = E.S, R = Ink.R;
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// ---------------- 输入 ----------------
function toLogical(cx, cy) { return { x: (cx - view.ox) / view.scale, y: (cy - view.oy) / view.scale }; }
function menuTap(p) {
  if (S.menuPanel === "chapters") {
    if (inRect(p, R.PANEL_BACK)) { S.menuPanel = null; return; }
    for (let i = 0; i < 3; i++) if (inRect(p, R.CHAPTER_RECT(i))) { if (R.chapterUnlocked(i)) E.startRun("campaign", i + 1); else E.toast(E.T("chapterLocked")); return; }
    return;
  }
  if (S.menuPanel === "camp") {
    if (inRect(p, R.PANEL_BACK)) { S.menuPanel = null; return; }
    Ink.DATA.UPGRADES.forEach((u, i) => { if (inRect(p, R.UP_BUY(i))) E.buyUpgrade(u.id); });
    return;
  }
  if (S.menuPanel === "codex") { if (inRect(p, R.PANEL_BACK)) S.menuPanel = null; return; }
  const M = R.MENU;
  if (inRect(p, M.mute)) { Ink.audio.toggleMute(); return; }
  if (inRect(p, M.campaign)) { S.menuPanel = "chapters"; Ink.audio.sfx("click"); return; }
  if (inRect(p, M.daily)) { E.startRun("daily"); return; }
  if (inRect(p, M.endless)) { E.startRun("endless"); return; }
  if (inRect(p, M.camp)) { S.menuPanel = "camp"; Ink.audio.sfx("click"); return; }
  if (inRect(p, M.codex)) { S.menuPanel = "codex"; Ink.audio.sfx("click"); return; }
}
function onDown(p) {
  Ink.audio.unlock();
  if (S.scene === "menu") { menuTap(p); return; }
  if (S.over) {
    if (S.resultT < 0.5) return;
    const B = R.RES;
    if (!S.doubled && inRect(p, B.dbl)) { E.requestAd("double"); return; }
    const nextOk = R.resultButtons();
    if (nextOk) {
      if (inRect(p, B.again)) { E.startRun(S.mode, S.chapter); return; }
      if (inRect(p, B.next)) { E.startRun("campaign", S.chapter + 1); return; }
    } else if (inRect(p, { x: 110, y: 584, w: 170, h: 48 })) { E.startRun(S.mode, S.chapter); return; }
    if (inRect(p, B.menu)) { E.goMenu(); return; }
    return;
  }
  if (S.modal) {
    const m = S.modal;
    if (m.kind === "decree") {
      if (m.picked >= 0) return;
      for (let k = 0; k < 3; k++) if (inRect(p, E.decreeCardRect(k))) { E.pickDecree(k); return; }
      if (inRect(p, R.DECREE_REFRESH)) { E.requestAd("refresh"); return; }
      if (inRect(p, R.DECREE_ALL)) { E.requestAd("all"); return; }
    } else if (m.kind === "revive") {
      if (inRect(p, R.REVIVE_BTN)) { E.requestAd("revive"); return; }
      if (inRect(p, R.GIVEUP_BTN)) { S.reviveUsed = true; S.modal = null; E.endRun(false); return; }
    }
    return;
  }
  if (inRect(p, R.BACK_BTN)) { E.goMenu(); return; }
  if (inRect(p, E.UI.adSupply) && S.supplyUsedWave !== S.wave) { E.requestAd("supply"); return; }
  if (inRect(p, E.UI.recruit)) { E.recruit(); return; }
  if (inRect(p, E.UI.shovel)) { E.toggleShovel(); return; }
  if (inRect(p, E.UI.speed)) { S.speed = S.speed === 2 ? 1 : 2; Ink.audio.sfx("click"); return; }
  if (inRect(p, E.UI.mute)) { Ink.audio.toggleMute(); return; }
  const i = E.cellAt(p.x, p.y);
  if (S.shovelMode) { E.shovelTap(i); return; }
  if (i >= 0 && S.grid[i]) S.drag = { from: i, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false };
}
function onMove(p) {
  if (!S.drag) return;
  S.drag.x = p.x; S.drag.y = p.y;
  if (Math.hypot(p.x - S.drag.sx, p.y - S.drag.sy) > 8) S.drag.moved = true;
}
function onUp(p) {
  if (!S.drag) return;
  const d = S.drag; S.drag = null;
  if (!d.moved) return;
  const to = E.cellAt(p.x, p.y);
  E.dropOn(d.from, to);
}
function bindInput() {
  if (IS_WX) {
    const pt = t => toLogical(t.clientX != null ? t.clientX : t.x, t.clientY != null ? t.clientY : t.y);
    WX.onTouchStart(e => { const t = e.touches && e.touches[0]; if (t) onDown(pt(t)); });
    WX.onTouchMove(e => { const t = e.touches && e.touches[0]; if (t) onMove(pt(t)); });
    WX.onTouchEnd(e => { const t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]); if (t) onUp(pt(t)); else S.drag = null; });
    WX.onTouchCancel && WX.onTouchCancel(() => { S.drag = null; });
    return;
  }
  const cv = mainCanvas;
  const evp = ev => { const r = cv.getBoundingClientRect(); return toLogical(ev.clientX - r.left, ev.clientY - r.top); };
  cv.addEventListener("pointerdown", ev => { ev.preventDefault(); onDown(evp(ev)); });
  window.addEventListener("pointermove", ev => { if (S.drag) onMove(evp(ev)); });
  window.addEventListener("pointerup", ev => { onUp(evp(ev)); });
  window.addEventListener("pointercancel", () => { S.drag = null; });
  cv.addEventListener("contextmenu", ev => ev.preventDefault());
}

// ---------------- 主循环 ----------------
let last = P.now(), fpsAcc = 0, fpsN = 0, fps = 60, loadingNotified = false;
function frame(now) {
  let rdt = (now - last) / 1000; last = now; rdt = Math.min(rdt, 0.05);
  if (Ink.sysPaused) rdt = 0; // paused by platform / ad: keep drawing, do not advance the battle
  fpsAcc += rdt; fpsN++; if (fpsAcc > 1) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (assetsReady) {
    E.update(rdt);
    // 信箱底色
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#0b0907"; ctx.fillRect(0, 0, mainCanvas.width, mainCanvas.height);
    const s = view.scale * view.dpr;
    R.render(ctx, [s, s, view.ox * view.dpr, view.oy * view.dpr]);
    if (!loadingNotified) { loadingNotified = true; try { SDK && SDK.gameLoadingFinished && SDK.gameLoadingFinished(); } catch (e) {} }
  }
  P.raf(frame);
}

// ---------------- 调试 / 验收接口 ----------------
G.__ink = {
  S, E, R, IMG, view: () => view,
  lang: () => Ink.lang,
  cellCenter(i) { const c = E.cellCenter(i); return { x: c.x * view.scale + view.ox, y: c.y * view.scale + view.oy }; },
  toScreen(x, y) { return { x: x * view.scale + view.ox, y: y * view.scale + view.oy }; },
  state() {
    return { scene: S.scene, panel: S.menuPanel, mode: S.mode, chapter: S.chapter, lang: Ink.lang, wave: S.wave, waveState: S.waveState, grain: Math.floor(S.grain),
      enemies: S.enemies.length, enemyTypes: S.enemies.map(e => e.type), shots: S.shots.length, modal: S.modal ? S.modal.kind : null, over: S.over, victory: S.victory,
      gateHp: Math.ceil(S.gateHp), stats: S.stats ? Object.assign({}, S.stats) : null, grid: S.grid.map(u => u ? u.glyph + u.lv : ""), assetsReady, fps: Math.round(fps),
      speed: S.speed, heroBanner: S.heroBanner ? S.heroBanner.pair.id : null, merit: E.Save.merit, up: Object.assign({}, E.Save.up), codex: Object.assign({}, E.Save.codex),
      shovels: S.shovelCount, decreesLv: Object.assign({}, S.decreesLv), adLog: E.AD_LOG.slice(), sprites: { infantry: !!IMG.infantry, shield: !!IMG.shield, cavalry: !!IMG.enemyCavalry, boss: !!IMG.boss } };
  },
  findMergePair() { for (let i = 0; i < 25; i++) for (let j = i + 1; j < 25; j++) if (E.canMerge(S.grid[i], S.grid[j])) return [i, j]; return null; },
  findHeroPair() { for (const p of Ink.DATA.HEROES) { const ia = S.grid.findIndex(u => u && u.glyph === p.a), ib = S.grid.findIndex(u => u && u.glyph === p.b); if (ia >= 0 && ib >= 0) return [ia, ib, p.id]; } return null; },
  neighbors: E.neighbors,
  place(i, glyph, lv) { S.grid[i] = E.makeUnit(glyph, lv || 1); E.checkHeroCombos(); },
  startRun: E.startRun, recruit: E.recruit, openDecree() { if (S.waveState !== "cleared") S.waveState = "fighting"; E.pickDecree; S.modal = null; S.decreeChoices = []; },
  forceDecree() { S.modal = null; S.waveState = "decree"; },
  grantAd: E.grantAd, requestAd: E.requestAd,
  clearWave() { S.enemies = []; S.spawnQueue = []; if (S.waveState === "spawning") S.waveState = "fighting"; },
  killGate() { S.gateHp = 0; S.reviveUsed = false; S.modal = { kind: "revive", t: 0 }; },
  save: E.Save,
};

// ---------------- 启动 ----------------
function isPlaygama() { try { return !!SDK && (SDK.target === "playgama" || G.HUOHUO_TARGET === "playgama"); } catch (e) { return false; } }
function applyBridgeLanguage() {
  if (!isPlaygama() || G.INKFRONT_FORCE_LANG) return;
  try {
    if (typeof location !== "undefined" && /[?&]lang=(zh|en)/.test(location.search || "")) return;
    const l = String((G.bridge && G.bridge.platform && G.bridge.platform.language) || "").toLowerCase();
    if (l) Ink.lang = l.indexOf("zh") === 0 ? "zh" : "en";
  } catch (e) {}
}
async function loadBridgeSave() {
  if (!isPlaygama() || !SDK.loadData) return;
  let v = null;
  try { v = await SDK.loadData(SAVE_KEY); } catch (e) { v = null; }
  if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { v = null; } }
  BRIDGE_STORE.mem[SAVE_KEY] = (v && typeof v === "object") ? v : null;
  BRIDGE_STORE.on = true;
}
function startGame() {
  E.loadSave();
  if (E.Save.muted && rawAudio && rawAudio.setMuted) rawAudio.setMuted(true);
  if (SDK && SDK.hostMuted) { Ink.hostMuted = true; applyAudioGate(); }
  R.initPaper();
  bindInput();
  Promise.all([loadImages(), loadFonts()]).then(() => {
    try { SDK && SDK.loadingProgress && SDK.loadingProgress(90); } catch (e) {}
    assetsReady = true;
  });
  P.raf(frame);
}
async function boot() {
  if (IS_WX) mainCanvas = mainCanvas; // 首个画布已创建
  resize();
  if (isPlaygama()) {
    // Bridge first, then the game: initialize, restore progress from Bridge storage, then load assets.
    try { await SDK.init(); } catch (e) {}
    try { SDK.gameLoadingStart && SDK.gameLoadingStart(); } catch (e) {}
    applyBridgeLanguage();
    await loadBridgeSave();
    startGame();
    return;
  }
  try { SDK && SDK.init && SDK.init(); SDK && SDK.gameLoadingStart && SDK.gameLoadingStart(); } catch (e) {}
  startGame();
}
boot();
})(typeof GameGlobal !== "undefined" && GameGlobal ? GameGlobal : (typeof globalThis !== "undefined" ? globalThis : this));
