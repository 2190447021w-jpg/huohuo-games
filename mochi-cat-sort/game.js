/* Mochi Cat Sort: Dessert Shelf - Main Game Engine, Bilingual UI & Monetization Hooks */
(function (global) {
  'use strict';

  var SAVE_KEY = 'mochi_cat_sort_v1';
  var INTERSTITIAL_COOLDOWN_MS = 75000;

  var I18N = {
    en: {
      level: 'Lv.',
      dailyTag: 'Daily',
      shop: 'Shop',
      welcome: 'Tap or drag 3 matching desserts onto one shelf!',
      undo: 'Undo',
      shuffle: 'Shuffle',
      extraShelf: '+1 Shelf',
      restart: 'Restart',
      stuckText: 'No space left! Add a shelf or retry.',
      stuckExtra: '🎬 +1 Shelf',
      retry: 'Retry',
      clearTitle: 'Order Packed! 🎀',
      clearDailyTitle: 'Daily Special Cleared! 🌟',
      clearSub: 'Mochi Cat loves your tidy dessert shelves!',
      nextLevel: 'Next Level →',
      doubleCoins: '🎬 Watch Ad · ×2 Coins',
      doubledDone: '✓ Doubled!',
      shopTitle: 'Mochi Bakery 🐾',
      tabCats: 'Cat Staff',
      tabDecor: 'Decor',
      tabDaily: 'Daily Gift',
      backToGame: 'Back to Shelves',
      equip: 'Equip',
      equipped: 'Active',
      owned: 'Owned',
      adUnlock: '🎬 Free Try',
      dailyBoxTitle: 'Daily Mystery Gift Box',
      dailyBoxDesc: 'Claim free bakery coins every day!',
      claimFree: 'Claim +50 🪙',
      claimedToday: 'Claimed Today',
      bonusSpinTitle: 'Lucky Dessert Spin',
      bonusSpinDesc: 'Watch a short video for +65 bonus coins!',
      watchForCoins: '🎬 +65 🪙',
      dailyLevelTitle: 'Today\'s Special Shelf',
      dailyLevelDesc: 'Play a unique daily puzzle for +85 coins!',
      playDaily: 'Play Now',
      dailyDone: 'Cleared Today',
      toastExtraAdded: '✨ Extra golden shelf added!',
      toastExtraUsed: 'Extra shelf already used on this level',
      toastUndoRefill: '↩️ +3 Undos refilled!',
      toastShuffleRefill: '🔀 +1 Shuffle refilled!',
      toastNoMoves: 'No moves to undo yet',
      toastShuffled: '🔀 Desserts neatly shuffled!',
      toastRefillLimit: 'Max ad refills reached on this level',
      toastAdUnavailable: 'Ad not ready right now — try again in a moment',
      toastNotEnoughCoins: 'Need more coins! Clear levels or claim Daily Gift.',
      toastUnlocked: '🎉 Unlocked!',
      toastCombo: 'COMBO ×',
      toastPacked: 'PACKED!',
      toastShelfUnlocked: '🎀 Shelf Unlocked!'
    },
    zh: {
      level: '第 ',
      levelSuffix: ' 关',
      dailyTag: '今日特供',
      shop: '店铺',
      welcome: '点击或拖动，把 3 个相同甜品放进同一货架！',
      undo: '撤销',
      shuffle: '洗牌',
      extraShelf: '+1 货架',
      restart: '重开',
      stuckText: '货架满啦！加个空货架或直接重开。',
      stuckExtra: '🎬 +1 货架',
      retry: '重开',
      clearTitle: '礼盒打包完成！🎀',
      clearDailyTitle: '今日特供通关！🌟',
      clearSub: '麻薯店长超满意你的整齐货架！',
      nextLevel: '下一关 →',
      doubleCoins: '🎬 看视频 · 金币 ×2',
      doubledDone: '✓ 已翻倍！',
      shopTitle: '喵喵甜品铺 🐾',
      tabCats: '猫咪店员',
      tabDecor: '店铺装潢',
      tabDaily: '每日宝箱',
      backToGame: '回到货架',
      equip: '上岗',
      equipped: '值班中',
      owned: '已拥有',
      adUnlock: '🎬 看视频解锁',
      dailyBoxTitle: '每日神秘甜品盒',
      dailyBoxDesc: '每天免费领取店铺金币！',
      claimFree: '免费领 +50 🪙',
      claimedToday: '今日已领',
      bonusSpinTitle: '幸运甜品扭蛋',
      bonusSpinDesc: '看一段激励视频额外拿 +65 金币！',
      watchForCoins: '🎬 领 +65 🪙',
      dailyLevelTitle: '今日特供货架',
      dailyLevelDesc: '挑战今日限定关卡，赢取 +85 金币！',
      playDaily: '立即挑战',
      dailyDone: '今日已通关',
      toastExtraAdded: '✨ 已添加金色临时货架！',
      toastExtraUsed: '本关已使用过额外货架',
      toastUndoRefill: '↩️ 已补充 3 次撤销！',
      toastShuffleRefill: '🔀 已补充 1 次洗牌！',
      toastNoMoves: '还没有可撤销的步骤',
      toastShuffled: '🔀 甜品已重新洗牌！',
      toastRefillLimit: '本关道具补充已达上限',
      toastAdUnavailable: '广告暂未就绪，请稍后再试',
      toastNotEnoughCoins: '金币不足，通关或领每日宝箱吧！',
      toastUnlocked: '🎉 解锁成功！',
      toastCombo: '连击 ×',
      toastPacked: '打包成功！',
      toastShelfUnlocked: '🎀 丝带货架已解锁！'
    }
  };

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function detectLang() {
    try {
      var l = (navigator.language || 'en').toLowerCase();
      return l.indexOf('zh') === 0 ? 'zh' : 'en';
    } catch (e) { return 'en'; }
  }

  var state = {
    level: 1,
    coins: 0,
    unlockedCats: ['mochi'],
    activeCat: 'mochi',
    unlockedDecor: [],
    lang: detectLang(),
    muted: false,
    lastDailyClaim: '',
    lastDailyLevelDate: '',
    levelsClearedSinceAd: 0,
    lastInterstitialAt: 0,

    // Active run
    isDailyRun: false,
    cols: 2,
    baseCoins: 30,
    shelves: [],
    history: [],
    undosLeft: 2,
    shufflesLeft: 1,
    extraUsed: false,
    adRefillsUsed: 0,
    selected: null,        // { shelfIdx, slotIdx }
    dragging: null,        // { shelfIdx, slotIdx, item, x, y, startX, startY, moved }
    flights: [],           // animated moving items
    particles: [],         // confetti & sparkles
    popups: [],            // floating text popups
    combo: 0,
    comboTimer: 0,
    catCheerTimer: 0,
    levelCleared: false,
    clearCoinsEarned: 0,
    doubledThisClear: false,
    movesMade: 0,
    paused: false,
    shopTab: 'cats',
    time: 0,
    layout: { headerH: 108, shelfRects: [], itemSize: 48 }
  };

  var sdk = global.HuohuoSDK;
  var audio = global.MochiAudio;
  var levelsApi = global.MochiLevels;
  var art = global.MochiArt;

  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var dpr = 1;
  var cw = 390, ch = 640;

  var el = {
    levelPill: document.getElementById('level-pill'),
    coinVal: document.getElementById('coin-val'),
    shopLabel: document.getElementById('shop-label'),
    shopDot: document.getElementById('shop-dot'),
    btnShop: document.getElementById('btn-shop'),
    btnLang: document.getElementById('btn-lang'),
    btnMute: document.getElementById('btn-mute'),
    welcomePill: document.getElementById('welcome-pill'),
    stuckBanner: document.getElementById('stuck-banner'),
    stuckText: document.getElementById('stuck-text'),
    stuckExtraBtn: document.getElementById('stuck-extra-btn'),
    stuckRetryBtn: document.getElementById('stuck-retry-btn'),
    btnUndo: document.getElementById('btn-undo'),
    btnShuffle: document.getElementById('btn-shuffle'),
    btnExtra: document.getElementById('btn-extra'),
    btnRestart: document.getElementById('btn-restart'),
    badgeUndo: document.getElementById('badge-undo'),
    badgeShuffle: document.getElementById('badge-shuffle'),
    badgeExtra: document.getElementById('badge-extra'),
    lblUndo: document.getElementById('lbl-undo'),
    lblShuffle: document.getElementById('lbl-shuffle'),
    lblExtra: document.getElementById('lbl-extra'),
    lblRestart: document.getElementById('lbl-restart'),
    toast: document.getElementById('toast'),
    modalClear: document.getElementById('modal-clear'),
    clearTitle: document.getElementById('clear-title'),
    clearSub: document.getElementById('clear-sub'),
    clearCoins: document.getElementById('clear-coins'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnDoubleCoins: document.getElementById('btn-double-coins'),
    modalShop: document.getElementById('modal-shop'),
    shopTitle: document.getElementById('shop-title'),
    shopList: document.getElementById('shop-list'),
    tabCats: document.getElementById('tab-cats'),
    tabDecor: document.getElementById('tab-decor'),
    tabDaily: document.getElementById('tab-daily'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    btnCloseShopBottom: document.getElementById('btn-close-shop-bottom')
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  var toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.add('hidden'); }, 2200);
  }

  function saveProgress() {
    var payload = {
      level: state.level,
      coins: state.coins,
      unlockedCats: state.unlockedCats,
      activeCat: state.activeCat,
      unlockedDecor: state.unlockedDecor,
      lang: state.lang,
      muted: state.muted,
      lastDailyClaim: state.lastDailyClaim,
      lastDailyLevelDate: state.lastDailyLevelDate
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); } catch (e) {}
    if (sdk) { try { sdk.saveData(payload, SAVE_KEY); } catch (e) {} }
  }

  function applySave(data) {
    if (!data || typeof data !== 'object') return;
    if (typeof data.level === 'number' && data.level >= 1) state.level = Math.floor(data.level);
    if (typeof data.coins === 'number' && data.coins >= 0) state.coins = Math.floor(data.coins);
    if (Array.isArray(data.unlockedCats) && data.unlockedCats.length) state.unlockedCats = data.unlockedCats;
    if (typeof data.activeCat === 'string') state.activeCat = data.activeCat;
    if (Array.isArray(data.unlockedDecor)) state.unlockedDecor = data.unlockedDecor;
    if (data.lang === 'en' || data.lang === 'zh') state.lang = data.lang;
    if (typeof data.muted === 'boolean') state.muted = data.muted;
    if (typeof data.lastDailyClaim === 'string') state.lastDailyClaim = data.lastDailyClaim;
    if (typeof data.lastDailyLevelDate === 'string') state.lastDailyLevelDate = data.lastDailyLevelDate;
  }

  function cloneShelves(shelves) {
    return JSON.parse(JSON.stringify(shelves));
  }

  function resizeCanvas() {
    var wrap = canvas.parentElement;
    if (!wrap) return;
    var rect = wrap.getBoundingClientRect();
    cw = Math.max(280, Math.floor(rect.width));
    ch = Math.max(360, Math.floor(rect.height));
    dpr = Math.min(2.5, global.devicePixelRatio || 1);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    computeLayout();
  }

  function computeLayout() {
    var headerH = Math.max(96, Math.min(126, Math.round(ch * 0.2)));
    var shelves = state.shelves;
    var n = shelves.length;
    var cols = n >= 9 ? 3 : 2;
    var rows = Math.max(1, Math.ceil(n / cols));

    var padX = cols === 3 ? 10 : 14;
    var gapX = cols === 3 ? 8 : 12;
    var topPad = headerH + 16;
    var bottomPad = 18;
    var availH = Math.max(180, ch - topPad - bottomPad);
    var gapY = Math.min(16, Math.max(9, Math.floor(availH * 0.032)));

    var shelfW = (cw - padX * 2 - gapX * (cols - 1)) / cols;
    var shelfH = Math.min(92, Math.max(60, (availH - gapY * (rows - 1)) / rows));
    var totalGridH = rows * shelfH + (rows - 1) * gapY;
    var startY = topPad + Math.max(0, (availH - totalGridH) * 0.42);

    var rects = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / cols);
      var c = i % cols;
      // Center last row if odd count
      var itemsInRow = (r === rows - 1 && n % cols !== 0) ? (n % cols) : cols;
      var rowW = itemsInRow * shelfW + (itemsInRow - 1) * gapX;
      var rowStartX = (cw - rowW) / 2;
      rects.push({
        x: rowStartX + c * (shelfW + gapX),
        y: startY + r * (shelfH + gapY),
        w: shelfW,
        h: shelfH
      });
    }

    var itemSize = Math.min((shelfW / 3) * 0.94, shelfH * 0.72);
    state.layout = { headerH: headerH, shelfRects: rects, itemSize: itemSize };
  }

  function slotCenter(shelfIdx, slotIdx) {
    var rect = state.layout.shelfRects[shelfIdx];
    if (!rect) return { x: cw / 2, y: ch / 2 };
    var slotW = rect.w / 3;
    return {
      x: rect.x + slotW * (slotIdx + 0.5),
      y: rect.y + rect.h * 0.52
    };
  }

  function loadLevel(num, isDaily) {
    var data = isDaily ? levelsApi.getDailyLevel() : levelsApi.getLevel(num);
    state.isDailyRun = !!isDaily;
    state.cols = data.cols;
    state.baseCoins = data.baseCoins;
    state.shelves = data.shelves;
    state.history = [];
    state.undosLeft = 2;
    state.shufflesLeft = 1;
    state.extraUsed = false;
    state.adRefillsUsed = 0;
    state.selected = null;
    state.dragging = null;
    state.flights = [];
    state.combo = 0;
    state.comboTimer = 0;
    state.levelCleared = false;
    state.doubledThisClear = false;
    state.movesMade = 0;

    el.modalClear.classList.add('hidden');
    el.stuckBanner.classList.add('hidden');
    if (state.level === 1 && !isDaily) {
      el.welcomePill.classList.remove('hidden');
    } else {
      el.welcomePill.classList.add('hidden');
    }

    computeLayout();
    updateUI();
  }

  function updateUI() {
    if (state.isDailyRun) {
      el.levelPill.textContent = '🌟 ' + t('dailyTag');
    } else {
      el.levelPill.textContent = state.lang === 'zh'
        ? (t('level') + state.level + t('levelSuffix'))
        : (t('level') + state.level);
    }
    el.coinVal.textContent = String(state.coins);
    el.shopLabel.textContent = t('shop');
    el.btnLang.textContent = state.lang === 'zh' ? '中' : 'EN';
    el.btnMute.textContent = state.muted ? '🔇' : '🔊';
    el.welcomePill.textContent = t('welcome');

    el.lblUndo.textContent = t('undo');
    el.lblShuffle.textContent = t('shuffle');
    el.lblExtra.textContent = t('extraShelf');
    el.lblRestart.textContent = t('restart');

    el.badgeUndo.textContent = state.undosLeft > 0 ? String(state.undosLeft) : '🎬';
    el.badgeUndo.className = 'booster-badge' + (state.undosLeft > 0 ? '' : ' ad-badge');

    el.badgeShuffle.textContent = state.shufflesLeft > 0 ? String(state.shufflesLeft) : '🎬';
    el.badgeShuffle.className = 'booster-badge' + (state.shufflesLeft > 0 ? '' : ' ad-badge');

    el.badgeExtra.textContent = state.extraUsed ? '✓' : '🎬';
    el.badgeExtra.className = 'booster-badge ' + (state.extraUsed ? 'used-badge' : 'ad-badge');
    el.btnExtra.disabled = state.extraUsed;

    el.stuckText.textContent = t('stuckText');
    el.stuckExtraBtn.textContent = t('stuckExtra');
    el.stuckExtraBtn.style.display = state.extraUsed ? 'none' : '';
    el.stuckRetryBtn.textContent = t('retry');

    // Notification dot on Shop button if Daily Gift is claimable
    el.shopDot.hidden = (state.lastDailyClaim === todayKey());

    // Highlight +1 Shelf button dynamically when <= 1 empty slot remains
    var emptySlots = countUnlockedEmptySlots();
    if (!state.extraUsed && emptySlots <= 1 && !state.levelCleared) {
      el.btnExtra.classList.add('highlight-ad');
    } else {
      el.btnExtra.classList.remove('highlight-ad');
    }
  }

  function countUnlockedEmptySlots() {
    var empty = 0;
    for (var i = 0; i < state.shelves.length; i++) {
      var sh = state.shelves[i];
      if (sh.locked) continue;
      for (var c = 0; c < 3; c++) if (!sh.front[c]) empty++;
    }
    return empty;
  }

  function countRemainingItems() {
    var total = 0;
    for (var i = 0; i < state.shelves.length; i++) {
      var sh = state.shelves[i];
      for (var c = 0; c < 3; c++) if (sh.front[c]) total++;
      for (var l = 0; l < sh.layers.length; l++) {
        for (var lc = 0; lc < 3; lc++) if (sh.layers[l][lc]) total++;
      }
    }
    return total;
  }

  function spawnConfetti(x, y, count) {
    var colors = ['#ff778e', '#ffd35c', '#6ec086', '#7f9ef2', '#ffb36b', '#d49eff'];
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 70 + Math.random() * 190;
      state.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 70,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.65 + Math.random() * 0.45,
        maxLife: 1.1,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 10
      });
    }
  }

  function addPopup(x, y, text, color) {
    state.popups.push({
      x: x, y: y, text: text, color: color || '#d94865',
      life: 1.0, maxLife: 1.0
    });
  }

  function revealHiddenOnShelf(shelf) {
    for (var c = 0; c < 3; c++) {
      if (shelf.front[c] && shelf.front[c].hidden) {
        shelf.front[c].hidden = false;
      }
    }
  }

  function promoteBackLayer(shelfIdx) {
    var sh = state.shelves[shelfIdx];
    if (!sh.front[0] && !sh.front[1] && !sh.front[2] && sh.layers.length > 0) {
      sh.front = sh.layers.shift();
      sh.flash = 0.55;
      // Edge case: if promoted row happens to be 3 identical, pack it too!
      checkShelfMatch(shelfIdx);
    }
  }

  function unlockRibbonShelves() {
    for (var i = 0; i < state.shelves.length; i++) {
      var sh = state.shelves[i];
      if (sh.locked) {
        sh.lockRemaining--;
        if (sh.lockRemaining <= 0) {
          sh.locked = false;
          sh.lockRemaining = 0;
          sh.flash = 1.0;
          var r = state.layout.shelfRects[i];
          if (r) {
            spawnConfetti(r.x + r.w / 2, r.y + r.h / 2, 18);
            addPopup(r.x + r.w / 2, r.y + 10, t('toastShelfUnlocked'), '#e0425f');
          }
          audio.unlockShelf();
          // Check if unlocked shelf already contains a triple
          checkShelfMatch(i);
        }
      }
    }
  }

  function checkShelfMatch(shelfIdx) {
    var sh = state.shelves[shelfIdx];
    if (sh.locked) return false;
    var a = sh.front[0], b = sh.front[1], c = sh.front[2];
    if (!a || !b || !c) return false;
    if (a.hidden || b.hidden || c.hidden) return false;
    if (a.type === b.type && b.type === c.type) {
      // Triple match! Pack into gift box!
      sh.front = [null, null, null];
      sh.flash = 1.0;
      state.combo = state.comboTimer > 0 ? state.combo + 1 : 1;
      state.comboTimer = 4.2;
      state.catCheerTimer = 1.25;

      var rect = state.layout.shelfRects[shelfIdx];
      var cx = rect ? rect.x + rect.w / 2 : cw / 2;
      var cy = rect ? rect.y + rect.h / 2 : ch / 2;
      spawnConfetti(cx, cy, 26);
      var msg = state.combo >= 2 ? (t('toastCombo') + state.combo + '! 🎀') : (t('toastPacked') + ' 🎀');
      addPopup(cx, cy - 12, msg, state.combo >= 2 ? '#e05300' : '#d94865');

      audio.match(state.combo);
      if (state.combo >= 2 && sdk) sdk.happyTime();
      if (state.combo >= 3) audio.meow();

      unlockRibbonShelves();
      promoteBackLayer(shelfIdx);
      checkLevelState();
      return true;
    }
    return false;
  }

  function checkLevelState() {
    if (state.levelCleared) return;
    if (countRemainingItems() === 0) {
      onLevelClear();
      return;
    }
    var empty = countUnlockedEmptySlots();
    if (empty === 0) {
      el.stuckBanner.classList.remove('hidden');
    } else {
      el.stuckBanner.classList.add('hidden');
    }
    updateUI();
  }

  function onLevelClear() {
    state.levelCleared = true;
    state.catCheerTimer = 2.6;
    el.stuckBanner.classList.add('hidden');

    var bonusMult = state.unlockedDecor.indexOf('bell') !== -1 ? 1.15 : 1.0;
    var earned = Math.round(state.baseCoins * bonusMult);
    state.clearCoinsEarned = earned;
    state.coins += earned;
    state.levelsClearedSinceAd++;

    if (state.isDailyRun) {
      state.lastDailyLevelDate = todayKey();
    } else {
      state.level++;
    }
    saveProgress();

    spawnConfetti(cw * 0.3, ch * 0.35, 30);
    spawnConfetti(cw * 0.7, ch * 0.35, 30);
    audio.levelClear();
    if (sdk) sdk.happyTime();

    el.clearTitle.textContent = state.isDailyRun ? t('clearDailyTitle') : t('clearTitle');
    el.clearSub.textContent = t('clearSub');
    el.clearCoins.textContent = String(earned);
    el.btnNextLevel.textContent = t('nextLevel');
    el.btnDoubleCoins.textContent = t('doubleCoins');
    el.btnDoubleCoins.disabled = false;
    el.modalClear.classList.remove('hidden');
    updateUI();
  }

  function executeMove(fromShelfIdx, fromSlotIdx, toShelfIdx, preferredSlot) {
    if (state.levelCleared) return false;
    var src = state.shelves[fromShelfIdx];
    var dst = state.shelves[toShelfIdx];
    if (!src || !dst || src.locked || dst.locked) return false;
    if (fromShelfIdx === toShelfIdx) return false;

    var item = src.front[fromSlotIdx];
    if (!item) return false;

    // Find target empty slot
    var dstSlot = -1;
    if (typeof preferredSlot === 'number' && !dst.front[preferredSlot]) {
      dstSlot = preferredSlot;
    } else {
      for (var c = 0; c < 3; c++) { if (!dst.front[c]) { dstSlot = c; break; } }
    }
    if (dstSlot === -1) {
      audio.invalid();
      return false;
    }

    // Save undo snapshot
    state.history.push(cloneShelves(state.shelves));
    if (state.history.length > 30) state.history.shift();

    // Perform move
    var p0 = slotCenter(fromShelfIdx, fromSlotIdx);
    var p1 = slotCenter(toShelfIdx, dstSlot);
    src.front[fromSlotIdx] = null;
    item.hidden = false;
    dst.front[dstSlot] = item;
    revealHiddenOnShelf(src);
    revealHiddenOnShelf(dst);

    state.movesMade++;
    el.welcomePill.classList.add('hidden');

    // Add smooth flight animation
    state.flights.push({
      uid: item.uid,
      type: item.type,
      x0: p0.x, y0: p0.y,
      x1: p1.x, y1: p1.y,
      t: 0, dur: 0.17
    });

    audio.drop();
    promoteBackLayer(fromShelfIdx);
    checkShelfMatch(toShelfIdx);
    checkLevelState();
    return true;
  }

  function findSmartAutoTarget(fromShelfIdx, itemType) {
    // 1. Prefer shelf with 2 matching items and 1 empty slot
    for (var i = 0; i < state.shelves.length; i++) {
      if (i === fromShelfIdx || state.shelves[i].locked) continue;
      var sh = state.shelves[i];
      var empty = -1, matches = 0;
      for (var c = 0; c < 3; c++) {
        if (!sh.front[c]) empty = c;
        else if (!sh.front[c].hidden && sh.front[c].type === itemType) matches++;
      }
      if (empty !== -1 && matches === 2) return { shelfIdx: i, slotIdx: empty };
    }
    // 2. Shelf with 1 matching item and empty slot
    for (var j = 0; j < state.shelves.length; j++) {
      if (j === fromShelfIdx || state.shelves[j].locked) continue;
      var sh2 = state.shelves[j];
      var empty2 = -1, matches2 = 0;
      for (var c2 = 0; c2 < 3; c2++) {
        if (!sh2.front[c2]) empty2 = c2;
        else if (!sh2.front[c2].hidden && sh2.front[c2].type === itemType) matches2++;
      }
      if (empty2 !== -1 && matches2 === 1) return { shelfIdx: j, slotIdx: empty2 };
    }
    // 3. Any empty slot
    for (var k = 0; k < state.shelves.length; k++) {
      if (k === fromShelfIdx || state.shelves[k].locked) continue;
      for (var c3 = 0; c3 < 3; c3++) {
        if (!state.shelves[k].front[c3]) return { shelfIdx: k, slotIdx: c3 };
      }
    }
    return null;
  }

  // ---- Rewarded Ad & Booster Actions ----
  function watchRewarded(placement, onSuccess) {
    if (!sdk || typeof sdk.showRewarded !== 'function') {
      showToast(t('toastAdUnavailable'));
      return;
    }
    sdk.showRewarded(placement).then(function (res) {
      if (res && res.rewarded) {
        onSuccess();
      } else {
        showToast(t('toastAdUnavailable'));
      }
    });
  }

  function onUndoClick() {
    audio.unlock();
    if (state.levelCleared) return;
    if (state.undosLeft > 0) {
      if (!state.history.length) { showToast(t('toastNoMoves')); return; }
      state.shelves = state.history.pop();
      state.undosLeft--;
      state.selected = null;
      audio.pickup();
      computeLayout();
      checkLevelState();
      updateUI();
    } else {
      if (state.adRefillsUsed >= 2) { showToast(t('toastRefillLimit')); return; }
      watchRewarded('refill_undo', function () {
        state.adRefillsUsed++;
        state.undosLeft += 3;
        audio.coin();
        showToast(t('toastUndoRefill'));
        updateUI();
      });
    }
  }

  function doShuffle() {
    var slots = [];
    var items = [];
    for (var i = 0; i < state.shelves.length; i++) {
      if (state.shelves[i].locked) continue;
      for (var c = 0; c < 3; c++) {
        if (state.shelves[i].front[c]) {
          slots.push([i, c]);
          items.push(state.shelves[i].front[c]);
        }
      }
    }
    if (items.length < 2) return;
    state.history.push(cloneShelves(state.shelves));
    for (var k = items.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var tmp = items[k]; items[k] = items[j]; items[j] = tmp;
    }
    for (var s = 0; s < slots.length; s++) {
      items[s].hidden = false;
      state.shelves[slots[s][0]].front[slots[s][1]] = items[s];
    }
    for (var si = 0; si < state.shelves.length; si++) {
      state.shelves[si].flash = 0.65;
      checkShelfMatch(si);
    }
    audio.unlockShelf();
    showToast(t('toastShuffled'));
    checkLevelState();
  }

  function onShuffleClick() {
    audio.unlock();
    if (state.levelCleared) return;
    if (state.shufflesLeft > 0) {
      state.shufflesLeft--;
      doShuffle();
      updateUI();
    } else {
      if (state.adRefillsUsed >= 2) { showToast(t('toastRefillLimit')); return; }
      watchRewarded('refill_shuffle', function () {
        state.adRefillsUsed++;
        state.shufflesLeft += 1;
        audio.coin();
        showToast(t('toastShuffleRefill'));
        updateUI();
      });
    }
  }

  function onExtraShelfClick() {
    audio.unlock();
    if (state.levelCleared) return;
    if (state.extraUsed) { showToast(t('toastExtraUsed')); return; }
    watchRewarded('extra_shelf', function () {
      state.extraUsed = true;
      var extra = levelsApi.makeShelf(state.shelves.length, [null, null, null], [], 0);
      extra.extra = true;
      extra.flash = 1.0;
      state.shelves.push(extra);
      computeLayout();
      el.stuckBanner.classList.add('hidden');
      audio.unlockShelf();
      spawnConfetti(cw / 2, ch * 0.78, 22);
      showToast(t('toastExtraAdded'));
      updateUI();
    });
  }

  function onNextLevelClick() {
    audio.unlock();
    el.modalClear.classList.add('hidden');

    var goNext = function () {
      loadLevel(state.level, false);
    };

    // Interstitial pacing: Level 3+, every 2-3 clears, strictly >= 75s cooldown
    var now = Date.now();
    var shouldShowInterstitial =
      state.level >= 3 &&
      state.levelsClearedSinceAd >= 2 &&
      (now - state.lastInterstitialAt) >= INTERSTITIAL_COOLDOWN_MS &&
      sdk && typeof sdk.showInterstitial === 'function';

    if (shouldShowInterstitial) {
      state.levelsClearedSinceAd = 0;
      state.lastInterstitialAt = now;
      sdk.showInterstitial('level_end', { minGapMs: INTERSTITIAL_COOLDOWN_MS }).then(goNext, goNext);
    } else {
      goNext();
    }
  }

  function onDoubleCoinsClick() {
    audio.unlock();
    if (state.doubledThisClear) return;
    watchRewarded('double_coins', function () {
      state.doubledThisClear = true;
      state.coins += state.clearCoinsEarned;
      state.lastInterstitialAt = Date.now();
      el.clearCoins.textContent = String(state.clearCoinsEarned * 2);
      el.btnDoubleCoins.textContent = t('doubledDone');
      el.btnDoubleCoins.disabled = true;
      saveProgress();
      audio.coin();
      spawnConfetti(cw / 2, ch * 0.4, 24);
      updateUI();
    });
  }

  // ---- Bakery Shop & Daily Gift UI ----
  function renderShop() {
    el.shopTitle.textContent = t('shopTitle');
    el.tabCats.textContent = t('tabCats');
    el.tabDecor.textContent = t('tabDecor');
    el.tabDaily.textContent = t('tabDaily');
    el.btnCloseShopBottom.textContent = t('backToGame');

    var tabs = el.modalShop.querySelectorAll('.shop-tab');
    for (var ti = 0; ti < tabs.length; ti++) {
      tabs[ti].classList.toggle('active', tabs[ti].getAttribute('data-tab') === state.shopTab);
    }

    el.shopList.innerHTML = '';

    if (state.shopTab === 'cats') {
      levelsApi.CAT_SKINS.forEach(function (cat) {
        var owned = state.unlockedCats.indexOf(cat.id) !== -1;
        var active = state.activeCat === cat.id;
        var row = document.createElement('div');
        row.className = 'shop-item';
        var name = state.lang === 'zh' ? cat.zh : cat.en;
        row.innerHTML =
          '<div class="shop-item-info">' +
            '<div class="shop-emoji">' + cat.emoji + '</div>' +
            '<div><div class="shop-name">' + name + '</div>' +
            '<div class="shop-desc">' + (owned ? (active ? t('equipped') : t('owned')) : ('🪙 ' + cat.cost)) + '</div></div>' +
          '</div>' +
          '<div class="shop-item-actions"></div>';
        var act = row.querySelector('.shop-item-actions');

        if (owned) {
          var b = document.createElement('button');
          b.className = 'btn btn-sm ' + (active ? 'btn-ghost' : 'btn-primary');
          b.textContent = active ? t('equipped') : t('equip');
          b.disabled = active;
          b.onclick = function () {
            state.activeCat = cat.id;
            state.catCheerTimer = 1.1;
            audio.meow();
            saveProgress();
            renderShop();
          };
          act.appendChild(b);
        } else {
          var buy = document.createElement('button');
          buy.className = 'btn btn-sm btn-primary';
          buy.textContent = '🪙 ' + cat.cost;
          buy.onclick = function () {
            if (state.coins < cat.cost) { showToast(t('toastNotEnoughCoins')); audio.invalid(); return; }
            state.coins -= cat.cost;
            state.unlockedCats.push(cat.id);
            state.activeCat = cat.id;
            state.catCheerTimer = 1.4;
            audio.levelClear();
            saveProgress();
            updateUI();
            renderShop();
            showToast(t('toastUnlocked'));
          };
          act.appendChild(buy);

          var adBtn = document.createElement('button');
          adBtn.className = 'btn btn-sm btn-ad';
          adBtn.textContent = t('adUnlock');
          adBtn.onclick = function () {
            watchRewarded('unlock_cat_' + cat.id, function () {
              if (state.unlockedCats.indexOf(cat.id) === -1) state.unlockedCats.push(cat.id);
              state.activeCat = cat.id;
              state.catCheerTimer = 1.5;
              audio.meow();
              saveProgress();
              updateUI();
              renderShop();
              showToast(t('toastUnlocked'));
            });
          };
          act.appendChild(adBtn);
        }
        el.shopList.appendChild(row);
      });
    } else if (state.shopTab === 'decor') {
      levelsApi.DECOR_ITEMS.forEach(function (dec) {
        var owned = state.unlockedDecor.indexOf(dec.id) !== -1;
        var row = document.createElement('div');
        row.className = 'shop-item';
        var name = state.lang === 'zh' ? dec.zh : dec.en;
        var desc = state.lang === 'zh' ? dec.descZh : dec.descEn;
        row.innerHTML =
          '<div class="shop-item-info">' +
            '<div class="shop-emoji">' + dec.emoji + '</div>' +
            '<div><div class="shop-name">' + name + '</div>' +
            '<div class="shop-desc">' + desc + '</div></div>' +
          '</div>' +
          '<div class="shop-item-actions"></div>';
        var act = row.querySelector('.shop-item-actions');
        var btn = document.createElement('button');
        btn.className = 'btn btn-sm ' + (owned ? 'btn-ghost' : 'btn-primary');
        btn.textContent = owned ? t('owned') : ('🪙 ' + dec.cost);
        btn.disabled = owned;
        btn.onclick = function () {
          if (state.coins < dec.cost) { showToast(t('toastNotEnoughCoins')); audio.invalid(); return; }
          state.coins -= dec.cost;
          state.unlockedDecor.push(dec.id);
          audio.levelClear();
          saveProgress();
          updateUI();
          renderShop();
          showToast(t('toastUnlocked'));
        };
        act.appendChild(btn);
        el.shopList.appendChild(row);
      });
    } else {
      // Daily Gift + Bonus Spin + Daily Special Level
      var today = todayKey();
      var claimed = state.lastDailyClaim === today;
      var dailyCleared = state.lastDailyLevelDate === today;

      // 1. Free Daily Box
      var r1 = document.createElement('div');
      r1.className = 'shop-item';
      r1.innerHTML =
        '<div class="shop-item-info"><div class="shop-emoji">🎁</div>' +
        '<div><div class="shop-name">' + t('dailyBoxTitle') + '</div><div class="shop-desc">' + t('dailyBoxDesc') + '</div></div></div>' +
        '<div class="shop-item-actions"></div>';
      var b1 = document.createElement('button');
      b1.className = 'btn btn-sm ' + (claimed ? 'btn-ghost' : 'btn-pink');
      b1.textContent = claimed ? t('claimedToday') : t('claimFree');
      b1.disabled = claimed;
      b1.onclick = function () {
        state.lastDailyClaim = today;
        state.coins += 50;
        audio.coin();
        saveProgress();
        updateUI();
        renderShop();
      };
      r1.querySelector('.shop-item-actions').appendChild(b1);
      el.shopList.appendChild(r1);

      // 2. Rewarded Bonus Spin
      var r2 = document.createElement('div');
      r2.className = 'shop-item';
      r2.innerHTML =
        '<div class="shop-item-info"><div class="shop-emoji">🎰</div>' +
        '<div><div class="shop-name">' + t('bonusSpinTitle') + '</div><div class="shop-desc">' + t('bonusSpinDesc') + '</div></div></div>' +
        '<div class="shop-item-actions"></div>';
      var b2 = document.createElement('button');
      b2.className = 'btn btn-sm btn-ad';
      b2.textContent = t('watchForCoins');
      b2.onclick = function () {
        watchRewarded('daily_bonus_spin', function () {
          state.coins += 65;
          audio.coin();
          saveProgress();
          updateUI();
          showToast('🪙 +65!');
        });
      };
      r2.querySelector('.shop-item-actions').appendChild(b2);
      el.shopList.appendChild(r2);

      // 3. Daily Special Level
      var r3 = document.createElement('div');
      r3.className = 'shop-item';
      r3.innerHTML =
        '<div class="shop-item-info"><div class="shop-emoji">🌟</div>' +
        '<div><div class="shop-name">' + t('dailyLevelTitle') + '</div><div class="shop-desc">' + t('dailyLevelDesc') + '</div></div></div>' +
        '<div class="shop-item-actions"></div>';
      var b3 = document.createElement('button');
      b3.className = 'btn btn-sm ' + (dailyCleared ? 'btn-ghost' : 'btn-primary');
      b3.textContent = dailyCleared ? t('dailyDone') : t('playDaily');
      b3.disabled = dailyCleared;
      b3.onclick = function () {
        el.modalShop.classList.add('hidden');
        loadLevel(state.level, true);
      };
      r3.querySelector('.shop-item-actions').appendChild(b3);
      el.shopList.appendChild(r3);
    }
  }

  // ---- Pointer Input (Unified Tap + Drag) ----
  function getCanvasPos(ev) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top
    };
  }

  function hitTestShelf(x, y) {
    var rects = state.layout.shelfRects;
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 6 && y <= r.y + r.h + 6) {
        var slot = Math.min(2, Math.max(0, Math.floor((x - r.x) / (r.w / 3))));
        return { shelfIdx: i, slotIdx: slot };
      }
    }
    return null;
  }

  canvas.addEventListener('pointerdown', function (ev) {
    audio.unlock();
    if (state.paused || state.levelCleared) return;
    ev.preventDefault();
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
    }

    var p = getCanvasPos(ev);
    // Tap Cat Chef in header for cute meow!
    if (p.y < state.layout.headerH) {
      state.catCheerTimer = 0.85;
      audio.meow();
      spawnConfetti(cw / 2, state.layout.headerH - 42, 8);
      return;
    }

    var hit = hitTestShelf(p.x, p.y);
    if (!hit) { state.selected = null; return; }
    var sh = state.shelves[hit.shelfIdx];
    if (sh.locked) { audio.invalid(); return; }

    var item = sh.front[hit.slotIdx];
    if (item) {
      state.dragging = {
        shelfIdx: hit.shelfIdx,
        slotIdx: hit.slotIdx,
        item: item,
        x: p.x, y: p.y,
        startX: p.x, startY: p.y,
        moved: false
      };
      audio.pickup();
    } else if (state.selected) {
      // Tapped empty slot while an item is selected
      var ok = executeMove(state.selected.shelfIdx, state.selected.slotIdx, hit.shelfIdx, hit.slotIdx);
      state.selected = null;
      if (!ok) audio.invalid();
    }
  });

  canvas.addEventListener('pointermove', function (ev) {
    if (!state.dragging) return;
    ev.preventDefault();
    var p = getCanvasPos(ev);
    state.dragging.x = p.x;
    state.dragging.y = p.y;
    if (Math.hypot(p.x - state.dragging.startX, p.y - state.dragging.startY) > 10) {
      state.dragging.moved = true;
    }
  });

  function finishPointer(ev) {
    if (!state.dragging) return;
    var drag = state.dragging;
    state.dragging = null;
    var p = getCanvasPos(ev);
    var hit = hitTestShelf(p.x, p.y);

    if (drag.moved) {
      // Drag-and-drop release
      if (hit && hit.shelfIdx !== drag.shelfIdx && !state.shelves[hit.shelfIdx].locked) {
        executeMove(drag.shelfIdx, drag.slotIdx, hit.shelfIdx, hit.slotIdx);
      } else {
        audio.drop();
      }
      state.selected = null;
    } else {
      // Tap behavior
      if (state.selected && state.selected.shelfIdx === drag.shelfIdx && state.selected.slotIdx === drag.slotIdx) {
        // Double-tap same dessert -> smart auto-move to matching shelf!
        var smart = findSmartAutoTarget(drag.shelfIdx, drag.item.type);
        if (smart) executeMove(drag.shelfIdx, drag.slotIdx, smart.shelfIdx, smart.slotIdx);
        state.selected = null;
      } else if (state.selected && state.selected.shelfIdx !== drag.shelfIdx) {
        // Tapped another shelf that has an empty slot -> move selected item there!
        var dst = state.shelves[drag.shelfIdx];
        var hasEmpty = !dst.front[0] || !dst.front[1] || !dst.front[2];
        if (hasEmpty) {
          executeMove(state.selected.shelfIdx, state.selected.slotIdx, drag.shelfIdx);
          state.selected = null;
        } else {
          // Otherwise switch selection to tapped item
          state.selected = { shelfIdx: drag.shelfIdx, slotIdx: drag.slotIdx };
        }
      } else {
        state.selected = { shelfIdx: drag.shelfIdx, slotIdx: drag.slotIdx };
      }
    }
  }

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', function () { state.dragging = null; });

  // ---- Main Render Loop ----
  var lastTs = 0;
  function tick(ts) {
    requestAnimationFrame(tick);
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!state.paused) {
      state.time += dt;
      if (state.comboTimer > 0) state.comboTimer = Math.max(0, state.comboTimer - dt);
      if (state.catCheerTimer > 0) state.catCheerTimer = Math.max(0, state.catCheerTimer - dt);

      for (var i = 0; i < state.shelves.length; i++) {
        if (state.shelves[i].flash > 0) state.shelves[i].flash = Math.max(0, state.shelves[i].flash - dt * 2.4);
      }
      for (var f = state.flights.length - 1; f >= 0; f--) {
        state.flights[f].t += dt;
        if (state.flights[f].t >= state.flights[f].dur) state.flights.splice(f, 1);
      }
      for (var p = state.particles.length - 1; p >= 0; p--) {
        var pt = state.particles[p];
        pt.life -= dt;
        pt.vy += 380 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += pt.vrot * dt;
        if (pt.life <= 0) state.particles.splice(p, 1);
      }
      for (var u = state.popups.length - 1; u >= 0; u--) {
        state.popups[u].life -= dt;
        state.popups[u].y -= 34 * dt;
        if (state.popups[u].life <= 0) state.popups.splice(u, 1);
      }
    }

    render();
  }

  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cw, ch);

    // 1. Cozy Bakery Header + Cat Chef + Decor
    art.drawBakeryHeader(ctx, cw, state.layout.headerH, state, state.time);

    // 2. Shelves
    var flyingUids = {};
    for (var fi = 0; fi < state.flights.length; fi++) flyingUids[state.flights[fi].uid] = true;

    var rects = state.layout.shelfRects;
    var itemSize = state.layout.itemSize;

    for (var s = 0; s < state.shelves.length; s++) {
      var sh = state.shelves[s];
      var rect = rects[s];
      if (!rect) continue;

      var hasEmpty = !sh.locked && (!sh.front[0] || !sh.front[1] || !sh.front[2]);
      var isTargetHighlight = hasEmpty && (
        (state.selected && state.selected.shelfIdx !== s) ||
        (state.dragging && state.dragging.moved && state.dragging.shelfIdx !== s)
      );

      art.drawShelf(ctx, rect, sh, { highlightTarget: isTargetHighlight });

      // Front row desserts
      for (var c = 0; c < 3; c++) {
        var it = sh.front[c];
        if (!it || flyingUids[it.uid]) continue;
        if (state.dragging && state.dragging.moved && state.dragging.shelfIdx === s && state.dragging.slotIdx === c) continue;

        var pos = slotCenter(s, c);
        var isSel = state.selected && state.selected.shelfIdx === s && state.selected.slotIdx === c;
        var liftY = isSel ? -10 - Math.sin(state.time * 8) * 3 : 0;
        var sc = isSel ? 1.12 : 1.0;

        art.drawDessert(ctx, it.type, pos.x, pos.y + liftY, itemSize, {
          scale: sc,
          hidden: it.hidden
        });
      }
    }

    // 3. Flying desserts
    for (var fl = 0; fl < state.flights.length; fl++) {
      var fly = state.flights[fl];
      var u = Math.min(1, fly.t / fly.dur);
      var ease = 1 - Math.pow(1 - u, 3);
      var fx = fly.x0 + (fly.x1 - fly.x0) * ease;
      var fy = fly.y0 + (fly.y1 - fly.y0) * ease - Math.sin(u * Math.PI) * 28;
      art.drawDessert(ctx, fly.type, fx, fy, itemSize, { scale: 1.08 });
    }

    // 4. Dragged ghost dessert
    if (state.dragging && state.dragging.moved) {
      art.drawDessert(ctx, state.dragging.item.type, state.dragging.x, state.dragging.y - 16, itemSize, {
        scale: 1.18,
        hidden: state.dragging.item.hidden
      });
    }

    // 5. Level 1 Move 1 Animated Hand Hint (instant 5-second onboarding!)
    if (state.level === 1 && !state.isDailyRun && state.movesMade === 0 && !state.dragging) {
      var hint = levelsApi.findHintMove(state.shelves);
      if (hint) {
        var aPos = slotCenter(hint.fromShelf, hint.fromSlot);
        var bPos = slotCenter(hint.toShelf, hint.toSlot);
        var cycle = (state.time * 0.85) % 1;
        var smooth = cycle < 0.7 ? (cycle / 0.7) : 1;
        var e = smooth * smooth * (3 - 2 * smooth);
        var hx = aPos.x + (bPos.x - aPos.x) * e;
        var hy = aPos.y + (bPos.y - aPos.y) * e + 16;

        // Glowing target ring
        ctx.save();
        ctx.strokeStyle = 'rgba(94, 185, 132, ' + (0.45 + 0.45 * Math.sin(state.time * 7)) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bPos.x, bPos.y, itemSize * 0.45, 0, Math.PI * 2);
        ctx.stroke();

        // Pointer emoji
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👆', hx, hy);
        ctx.restore();
      }
    }

    // 6. Confetti Particles
    for (var pi = 0; pi < state.particles.length; pi++) {
      var pt = state.particles[pi];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.fillStyle = pt.color;
      ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.65);
      ctx.restore();
    }

    // 7. Floating Popups
    for (var po = 0; po < state.popups.length; po++) {
      var pop = state.popups[po];
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life * 1.6);
      ctx.font = '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore();
  }

  // ---- Wire Up Buttons ----
  el.btnUndo.addEventListener('click', onUndoClick);
  el.btnShuffle.addEventListener('click', onShuffleClick);
  el.btnExtra.addEventListener('click', onExtraShelfClick);
  el.stuckExtraBtn.addEventListener('click', onExtraShelfClick);
  el.btnRestart.addEventListener('click', function () { audio.unlock(); loadLevel(state.level, state.isDailyRun); });
  el.stuckRetryBtn.addEventListener('click', function () { audio.unlock(); loadLevel(state.level, state.isDailyRun); });
  el.btnNextLevel.addEventListener('click', onNextLevelClick);
  el.btnDoubleCoins.addEventListener('click', onDoubleCoinsClick);

  el.btnLang.addEventListener('click', function () {
    audio.unlock();
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    saveProgress();
    updateUI();
    if (!el.modalShop.classList.contains('hidden')) renderShop();
  });

  el.btnMute.addEventListener('click', function () {
    state.muted = !state.muted;
    audio.setUserMuted(state.muted);
    if (!state.muted) audio.unlock();
    saveProgress();
    updateUI();
  });

  el.btnShop.addEventListener('click', function () {
    audio.unlock();
    renderShop();
    el.modalShop.classList.remove('hidden');
  });

  function closeShop() { el.modalShop.classList.add('hidden'); }
  el.btnCloseShop.addEventListener('click', closeShop);
  el.btnCloseShopBottom.addEventListener('click', closeShop);

  var shopTabBtns = el.modalShop.querySelectorAll('.shop-tab');
  for (var tb = 0; tb < shopTabBtns.length; tb++) {
    shopTabBtns[tb].addEventListener('click', function () {
      state.shopTab = this.getAttribute('data-tab');
      renderShop();
    });
  }

  global.addEventListener('resize', resizeCanvas);

  // ---- Boot & SDK Lifecycle ----
  async function boot() {
    // Load localStorage immediately so first frame has saved state
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) applySave(JSON.parse(raw));
    } catch (e) {}

    audio.setUserMuted(state.muted);

    if (sdk) {
      sdk.setSaveKey(SAVE_KEY);
      sdk.onPause(function () {
        state.paused = true;
        audio.setPaused(true);
      });
      sdk.onResume(function () {
        state.paused = false;
        audio.setPaused(false);
      });
      sdk.onHostMute(function (m) {
        audio.setHostMuted(!!m);
      });
      await sdk.init();
      sdk.gameLoadingStart();
      try {
        var cloud = await sdk.loadData(SAVE_KEY);
        if (cloud) applySave(cloud);
      } catch (e) {}
    }

    audio.setUserMuted(state.muted);
    resizeCanvas();
    loadLevel(state.level, false);
    requestAnimationFrame(tick);

    if (sdk) {
      await sdk.gameLoadingFinished();
      sdk.gameplayStart();
    }
  }

  // Expose minimal debug hook for automated smoke verification
  global.__MOCHI_GAME__ = {
    getState: function () { return state; },
    executeMove: executeMove,
    findHintMove: function () { return levelsApi.findHintMove(state.shelves); }
  };

  boot();
})(window);
