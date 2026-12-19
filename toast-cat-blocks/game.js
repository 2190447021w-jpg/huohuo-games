/* Toast Cat Blocks: Cozy Bakery - HuohuoStudio */
(function (global) {
  'use strict';

  var SDK = global.HuohuoSDK;
  var AudioSys = global.ToastAudio;
  var Art = global.ToastArt;

  var LOGICAL_W = 460;
  var LOGICAL_H = 680;
  var GRID_N = 8;
  var CELL_SIZE = 44;
  var CELL_GAP = 3;
  var STEP = CELL_SIZE + CELL_GAP;
  var BOARD_PAD = 11;
  var BOARD_SIZE = GRID_N * STEP - CELL_GAP + BOARD_PAD * 2; // 395
  var BOARD_X = Math.round((LOGICAL_W - BOARD_SIZE) / 2); // 32
  var BOARD_Y = 104;

  var RACK_X = 24;
  var RACK_Y = 514;
  var RACK_W = LOGICAL_W - 48;
  var RACK_H = 148;
  var SLOT_W = RACK_W / 3;

  var DAILY_TARGET = 1200;
  var DAILY_REWARD = 150;
  var INTERSTITIAL_GAP_MS = 75000;

  // 19 classic & satisfying polyomino shapes
  var SHAPES = [
    { name: '1x1', cells: [[0, 0]], weight: 8, friendly: true },
    { name: '1x2', cells: [[0, 0], [1, 0]], weight: 10, friendly: true },
    { name: '2x1', cells: [[0, 0], [0, 1]], weight: 10, friendly: true },
    { name: '1x3', cells: [[0, 0], [1, 0], [2, 0]], weight: 11, friendly: true },
    { name: '3x1', cells: [[0, 0], [0, 1], [0, 2]], weight: 11, friendly: true },
    { name: '1x4', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], weight: 7, friendly: false },
    { name: '4x1', cells: [[0, 0], [0, 1], [0, 2], [0, 3]], weight: 7, friendly: false },
    { name: '2x2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], weight: 12, friendly: true },
    { name: '2x3', cells: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], weight: 5, friendly: false },
    { name: '3x2', cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], weight: 5, friendly: false },
    { name: '3x3', cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], weight: 4, friendly: false },
    { name: 'L3a', cells: [[0, 0], [0, 1], [1, 1]], weight: 10, friendly: true },
    { name: 'L3b', cells: [[1, 0], [0, 1], [1, 1]], weight: 10, friendly: true },
    { name: 'L3c', cells: [[0, 0], [1, 0], [0, 1]], weight: 9, friendly: true },
    { name: 'L4', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], weight: 7, friendly: false },
    { name: 'J4', cells: [[1, 0], [1, 1], [1, 2], [0, 2]], weight: 7, friendly: false },
    { name: 'T4', cells: [[0, 0], [1, 0], [2, 0], [1, 1]], weight: 8, friendly: true },
    { name: 'Z4', cells: [[0, 0], [1, 0], [1, 1], [2, 1]], weight: 6, friendly: false },
    { name: 'S4', cells: [[1, 0], [2, 0], [0, 1], [1, 1]], weight: 6, friendly: false }
  ];

  var ORDERS = [
    { id: 'multi2', icon: '🥐', kind: 'multi', target: 1, reward: 40, en: 'Clear 2+ lines at once', zh: '单次消除 2 行或列以上' },
    { id: 'lines5', icon: '🍞', kind: 'lines', target: 5, reward: 45, en: 'Clear 5 lines', zh: '累计消除 5 行或列' },
    { id: 'place8', icon: '🧇', kind: 'place', target: 8, reward: 30, en: 'Place 8 pastries', zh: '摆放 8 块烘焙点心' },
    { id: 'streak3', icon: '🔥', kind: 'streak', target: 3, reward: 60, en: 'Reach a 3× Streak', zh: '达成 3 连消热火' },
    { id: 'cols3', icon: '🍓', kind: 'cols', target: 3, reward: 50, en: 'Clear 3 columns', zh: '累计消除 3 列' },
    { id: 'score400', icon: '🎂', kind: 'score', target: 400, reward: 55, en: 'Bake 400 points', zh: '单局再得 400 分' }
  ];

  var I18N = {
    en: {
      title: 'Toast Cat Blocks',
      subtitle: 'Cozy Bakery',
      score: 'SCORE',
      best: 'BEST',
      orderTitle: 'BAKERY ORDER',
      classicMode: 'CLASSIC ENDLESS',
      dailyMode: 'DAILY BAKE',
      btnDaily: '📅 Daily',
      btnClassic: '🍞 Classic',
      mDaily: 'Daily',
      mClassic: 'Classic',
      linesCleared: 'Lines Cleared',
      bestStreak: 'Best Streak',
      dailyGoal: 'Daily Goal: 1,200',
      boosters: 'BAKERY BOOSTERS',
      reroll: 'Refresh Tray',
      hammer: '3×3 Hammer',
      mReroll: 'Refresh',
      mHammer: 'Hammer',
      watchAd: '🎬 Watch Ad',
      hammerHint: 'Tap any cell on the tray to clear a 3×3 area!',
      flavors: 'PASTRY FLAVORS',
      tipsTitle: 'BAKER TIPS',
      tip1: 'Complete rows & columns to bake and clear them.',
      tip2: 'Clear multiple lines at once for huge combo bonuses!',
      tip3: 'Keep clearing on back-to-back turns to build a Streak.',
      controls: 'Drag pieces onto the 8×8 tray · Or click a piece, then click the tray',
      shopTitle: 'Cat Bakery Shop',
      tabSkins: 'Cat Bakers',
      tabThemes: 'Tray Themes',
      equip: 'Equip',
      equipped: 'Equipped',
      goTitle: 'Tray Full!',
      goSub: 'What a cozy baking session!',
      goScore: 'SCORE',
      goBest: 'BEST',
      goLines: 'LINES',
      goCoins: 'COINS',
      revive: 'Clear 4×4 & Continue',
      doubleCoins: 'Double Run Coins',
      playAgain: 'Bake Again',
      dailyWin: 'Daily Bake Complete!',
      dailySub: "You opened today's Bakery Treasure Chest!",
      dailyDouble: 'Double Chest (+150 🪙)',
      dailyContinue: 'Keep Baking',
      langBtn: '中文',
      orderDone: 'Order Complete! +{n} 🪙',
      revived: 'Center 4×4 Cleared! Keep baking!',
      hammerDone: 'Crumb Hammer Smash! 🔨',
      refreshed: 'Fresh tray baked! 🔄',
      doubled: 'Coins Doubled! +{n} 🪙',
      combo: 'COMBO ×{n}!',
      streak: 'STREAK ×{n}',
      perfect: 'PERFECT BAKE! ✨',
      newBest: 'NEW BEST! 🏆',
      catIdle: 'Drag pastries to bake!',
      catHammer: 'Tap a cell to smash 3×3!',
      catCheer: 'Purr-fect bake! ✨'
    },
    zh: {
      title: '喵喵吐司方块',
      subtitle: '温馨烘焙屋',
      score: '分数',
      best: '最高分',
      orderTitle: '烘焙订单',
      classicMode: '经典无尽模式',
      dailyMode: '每日烘焙挑战',
      btnDaily: '📅 每日挑战',
      btnClassic: '🍞 经典模式',
      mDaily: '每日',
      mClassic: '经典',
      linesCleared: '已消除行列',
      bestStreak: '最高连消',
      dailyGoal: '今日目标：1,200',
      boosters: '烘焙道具',
      reroll: '刷新托盘',
      hammer: '3×3 碎屑锤',
      mReroll: '刷新',
      mHammer: '小锤',
      watchAd: '🎬 看激励广告',
      hammerHint: '点击棋盘任意格子，敲碎周围 3×3 区域！',
      flavors: '点心口味图鉴',
      tipsTitle: '主厨小贴士',
      tip1: '填满一整行或一整列即可烘焙消除。',
      tip2: '同时消除多行多列，触发超高连击加分！',
      tip3: '连续回合保持消除，叠加连消倍率。',
      controls: '拖拽点心到 8×8 烤盘 · 也可点击点心再点烤盘放置',
      shopTitle: '猫咪烘焙商店',
      tabSkins: '主厨猫咪',
      tabThemes: '烤盘主题',
      equip: '装备',
      equipped: '已装备',
      goTitle: '烤盘装满啦！',
      goSub: '今天的烘焙时光真治愈！',
      goScore: '本局分数',
      goBest: '历史最高',
      goLines: '消除行列',
      goCoins: '本局金币',
      revive: '清空中心 4×4 继续',
      doubleCoins: '本局金币翻倍',
      playAgain: '再来一炉',
      dailyWin: '每日烘焙达成！',
      dailySub: '已开启今日烘焙宝箱奖励！',
      dailyDouble: '宝箱金币翻倍 (+150 🪙)',
      dailyContinue: '继续无尽烘焙',
      langBtn: 'EN',
      orderDone: '订单完成！+{n} 🪙',
      revived: '已清空中心 4×4！继续烘焙！',
      hammerDone: '碎屑锤出击！🔨',
      refreshed: '新鲜托盘出炉！🔄',
      doubled: '金币已翻倍！+{n} 🪙',
      combo: '多行连击 ×{n}！',
      streak: '连消 ×{n}',
      perfect: '完美烘焙！✨',
      newBest: '新纪录！🏆',
      catIdle: '把吐司拖进烤盘吧！',
      catHammer: '点击任意格子敲碎 3×3！',
      catCheer: '烤得太香啦！✨'
    }
  };

  // Seeded Mulberry32 PRNG for Daily Bake mode
  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function todayKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function seedFromDate(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Persistent profile
  var profile = {
    bestClassic: 0,
    bestDaily: 0,
    coins: 60,
    lang: 'en',
    skin: 'cream',
    theme: 'oak',
    ownedSkins: ['cream'],
    ownedThemes: ['oak'],
    dailyClaimedDate: '',
    orderIdx: 0
  };

  // Run state
  var mode = 'classic'; // 'classic' | 'daily'
  var rng = Math.random;
  var grid = []; // 8x8 of -1 or flavorIndex 0..5
  var tray = [null, null, null]; // { shape, flavor, w, h }
  var trayCount = 0;
  var score = 0;
  var runCoins = 0;
  var linesCleared = 0;
  var streak = 0;
  var maxStreak = 0;
  var maxCombo = 1;
  var revivedThisRun = false;
  var doubledThisRun = false;
  var dailyWonThisRun = false;
  var dailyDoubled = false;
  var gameOver = false;
  var newBestTriggered = false;

  // Order state
  var orderIdx = 0;
  var orderProgress = 0;

  // Interaction state
  var drag = null; // { slot, piece, x, y, pointerId, isTouch, startX, startY, moved }
  var selectedSlot = -1; // click-piece then click-board accessibility
  var hoverCell = null; // { gx, gy, valid, clearRows, clearCols }
  var hammerMode = false;
  var hammerHover = null; // { gx, gy }

  // Visual FX
  var particles = [];
  var floatTexts = [];
  var clearFlashes = []; // { gx, gy, flavor, t, maxT }
  var shakeTimer = 0;
  var shakeAmp = 0;
  var catCheerTimer = 0;
  var catSpeech = '';
  var catSpeechTimer = 0;
  var timeSec = 0;
  var shopTab = 'skins';
  var isPaused = false;
  var rafId = null;
  var lastFrame = 0;

  // DOM refs
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };

  function t(key, vars) {
    var dict = I18N[profile.lang] || I18N.en;
    var s = dict[key] || I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace('{' + k + '}', String(vars[k]));
      });
    }
    return s;
  }

  function showToast(msg) {
    var layer = $('toast-layer');
    if (!layer) return;
    var el = document.createElement('div');
    el.className = 'toast-pill';
    el.textContent = msg;
    layer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2250);
  }

  function saveProfile() {
    if (SDK && SDK.saveData) {
      SDK.saveData(profile, 'toast_cat_blocks_v1');
    }
  }

  function loadProfile() {
    if (!SDK || !SDK.loadData) return Promise.resolve();
    return SDK.loadData('toast_cat_blocks_v1').then(function (data) {
      if (data && typeof data === 'object') {
        if (typeof data.bestClassic === 'number') profile.bestClassic = data.bestClassic;
        if (typeof data.bestDaily === 'number') profile.bestDaily = data.bestDaily;
        if (typeof data.coins === 'number') profile.coins = data.coins;
        if (data.lang === 'en' || data.lang === 'zh') profile.lang = data.lang;
        if (typeof data.skin === 'string') profile.skin = data.skin;
        if (typeof data.theme === 'string') profile.theme = data.theme;
        if (Array.isArray(data.ownedSkins)) profile.ownedSkins = data.ownedSkins;
        if (Array.isArray(data.ownedThemes)) profile.ownedThemes = data.ownedThemes;
        if (typeof data.dailyClaimedDate === 'string') profile.dailyClaimedDate = data.dailyClaimedDate;
        if (typeof data.orderIdx === 'number') profile.orderIdx = data.orderIdx % ORDERS.length;
      }
    }).catch(function () {});
  }

  function makeEmptyGrid() {
    var g = [];
    for (var r = 0; r < GRID_N; r++) {
      var row = [];
      for (var c = 0; c < GRID_N; c++) row.push(-1);
      g.push(row);
    }
    return g;
  }

  function shapeDims(shape) {
    var maxX = 0, maxY = 0;
    for (var i = 0; i < shape.cells.length; i++) {
      if (shape.cells[i][0] > maxX) maxX = shape.cells[i][0];
      if (shape.cells[i][1] > maxY) maxY = shape.cells[i][1];
    }
    return { w: maxX + 1, h: maxY + 1 };
  }

  function canPlace(shape, gx, gy) {
    for (var i = 0; i < shape.cells.length; i++) {
      var cx = gx + shape.cells[i][0];
      var cy = gy + shape.cells[i][1];
      if (cx < 0 || cy < 0 || cx >= GRID_N || cy >= GRID_N) return false;
      if (grid[cy][cx] !== -1) return false;
    }
    return true;
  }

  function fitsAnywhere(shape) {
    for (var y = 0; y < GRID_N; y++) {
      for (var x = 0; x < GRID_N; x++) {
        if (canPlace(shape, x, y)) return true;
      }
    }
    return false;
  }

  function pickWeightedShape(pool) {
    var total = 0;
    for (var i = 0; i < pool.length; i++) total += pool[i].weight;
    var r = rng() * total;
    for (var j = 0; j < pool.length; j++) {
      r -= pool[j].weight;
      if (r <= 0) return pool[j];
    }
    return pool[pool.length - 1];
  }

  function makePiece(shape) {
    var d = shapeDims(shape);
    var flavor = Math.floor(rng() * Art.FLAVORS.length);
    return { shape: shape, flavor: flavor, w: d.w, h: d.h };
  }

  function generateTray() {
    trayCount++;
    var early = trayCount <= 5;
    var basePool = early ? SHAPES.filter(function (s) { return s.friendly; }) : SHAPES;
    var fittable = SHAPES.filter(function (s) { return fitsAnywhere(s); });

    for (var i = 0; i < 3; i++) {
      var chosen = pickWeightedShape(basePool);
      tray[i] = makePiece(chosen);
    }

    // Smart Piece Generator: guarantee at least 1 piece fits if any piece in SHAPES can fit
    var anyFits = tray.some(function (p) { return p && fitsAnywhere(p.shape); });
    if (!anyFits && fittable.length > 0) {
      var guaranteed = pickWeightedShape(fittable);
      tray[0] = makePiece(guaranteed);
    }
  }

  function previewClears(shape, gx, gy) {
    var rows = [];
    var cols = [];
    if (!canPlace(shape, gx, gy)) return { rows: rows, cols: cols };
    var placed = {};
    for (var i = 0; i < shape.cells.length; i++) {
      placed[(gx + shape.cells[i][0]) + ',' + (gy + shape.cells[i][1])] = true;
    }
    for (var r = 0; r < GRID_N; r++) {
      var fullR = true;
      for (var c = 0; c < GRID_N; c++) {
        if (grid[r][c] === -1 && !placed[c + ',' + r]) { fullR = false; break; }
      }
      if (fullR) rows.push(r);
    }
    for (var c2 = 0; c2 < GRID_N; c2++) {
      var fullC = true;
      for (var r2 = 0; r2 < GRID_N; r2++) {
        if (grid[r2][c2] === -1 && !placed[c2 + ',' + r2]) { fullC = false; break; }
      }
      if (fullC) cols.push(c2);
    }
    return { rows: rows, cols: cols };
  }

  function boardCellToXY(gx, gy) {
    return {
      x: BOARD_X + BOARD_PAD + gx * STEP,
      y: BOARD_Y + BOARD_PAD + gy * STEP
    };
  }

  function findSnapCell(piece, px, py) {
    // px, py is the visual center of the dragged piece
    var pieceW = piece.w * STEP - CELL_GAP;
    var pieceH = piece.h * STEP - CELL_GAP;
    var topLeftX = px - pieceW / 2;
    var topLeftY = py - pieceH / 2;
    var rawGx = (topLeftX - (BOARD_X + BOARD_PAD)) / STEP;
    var rawGy = (topLeftY - (BOARD_Y + BOARD_PAD)) / STEP;

    var best = null;
    var bestDist = 0.85;
    var baseX = Math.round(rawGx);
    var baseY = Math.round(rawGy);

    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        var gx = baseX + dx;
        var gy = baseY + dy;
        if (!canPlace(piece.shape, gx, gy)) continue;
        var dist = Math.hypot(gx - rawGx, gy - rawGy);
        if (dist < bestDist) {
          bestDist = dist;
          best = { gx: gx, gy: gy };
        }
      }
    }
    if (!best) return null;
    var clears = previewClears(piece.shape, best.gx, best.gy);
    return { gx: best.gx, gy: best.gy, valid: true, clearRows: clears.rows, clearCols: clears.cols };
  }

  function spawnParticles(x, y, color, count) {
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 45 + Math.random() * 145;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 3 + Math.random() * 4.5,
        color: color,
        t: 0,
        maxT: 0.48 + Math.random() * 0.35,
        star: Math.random() > 0.55
      });
    }
  }

  function spawnFloatText(x, y, text, color, scale) {
    floatTexts.push({
      x: x,
      y: y,
      text: text,
      color: color || '#fff7d6',
      scale: scale || 1,
      t: 0,
      maxT: 1.05
    });
  }

  function advanceOrder(eventKind, amount) {
    var ord = ORDERS[orderIdx];
    if (!ord) return;
    if (ord.kind === eventKind) {
      if (eventKind === 'streak') {
        orderProgress = Math.max(orderProgress, amount);
      } else {
        orderProgress += amount;
      }
    }
    if (orderProgress >= ord.target) {
      profile.coins += ord.reward;
      runCoins += ord.reward;
      AudioSys.playOrderComplete();
      if (SDK && SDK.happyTime) SDK.happyTime(0.6);
      catCheerTimer = 1.6;
      catSpeech = t('orderDone', { n: ord.reward });
      catSpeechTimer = 2.0;
      showToast(t('orderDone', { n: ord.reward }));
      orderIdx = (orderIdx + 1) % ORDERS.length;
      profile.orderIdx = orderIdx;
      orderProgress = 0;
      saveProfile();
    }
    updateHud();
  }

  function checkDailyGoal() {
    if (mode !== 'daily' || dailyWonThisRun) return;
    if (score >= DAILY_TARGET) {
      dailyWonThisRun = true;
      var today = todayKey();
      if (profile.dailyClaimedDate !== today) {
        profile.dailyClaimedDate = today;
        profile.coins += DAILY_REWARD;
        runCoins += DAILY_REWARD;
        saveProfile();
      }
      AudioSys.playOrderComplete();
      if (SDK && SDK.happyTime) SDK.happyTime(1);
      $('modal-daily').classList.remove('hidden');
      $('btn-daily-double').disabled = dailyDoubled;
      updateHud();
    }
  }

  function placePiece(slotIdx, gx, gy) {
    var piece = tray[slotIdx];
    if (!piece || !canPlace(piece.shape, gx, gy)) return false;

    AudioSys.unlock();
    AudioSys.playPlace();

    var fl = Art.FLAVORS[piece.flavor];
    var cxSum = 0, cySum = 0;
    for (var i = 0; i < piece.shape.cells.length; i++) {
      var x = gx + piece.shape.cells[i][0];
      var y = gy + piece.shape.cells[i][1];
      grid[y][x] = piece.flavor;
      var pos = boardCellToXY(x, y);
      cxSum += pos.x + CELL_SIZE / 2;
      cySum += pos.y + CELL_SIZE / 2;
      spawnParticles(pos.x + CELL_SIZE / 2, pos.y + CELL_SIZE / 2, fl.fillTop, 3);
    }

    var placedCount = piece.shape.cells.length;
    var placePts = placedCount * 5;
    score += placePts;

    tray[slotIdx] = null;
    selectedSlot = -1;
    hoverCell = null;

    // Check completed rows & columns
    var fullRows = [];
    var fullCols = [];
    for (var r = 0; r < GRID_N; r++) {
      var okR = true;
      for (var c = 0; c < GRID_N; c++) { if (grid[r][c] === -1) { okR = false; break; } }
      if (okR) fullRows.push(r);
    }
    for (var c2 = 0; c2 < GRID_N; c2++) {
      var okC = true;
      for (var r2 = 0; r2 < GRID_N; r2++) { if (grid[r2][c2] === -1) { okC = false; break; } }
      if (okC) fullCols.push(c2);
    }

    var clearedLines = fullRows.length + fullCols.length;
    var clearPts = 0;

    if (clearedLines > 0) {
      streak++;
      if (streak > maxStreak) maxStreak = streak;
      if (clearedLines > maxCombo) maxCombo = clearedLines;
      linesCleared += clearedLines;

      var toClear = {};
      fullRows.forEach(function (rr) {
        for (var cc = 0; cc < GRID_N; cc++) toClear[cc + ',' + rr] = true;
      });
      fullCols.forEach(function (cc) {
        for (var rr = 0; rr < GRID_N; rr++) toClear[cc + ',' + rr] = true;
      });

      Object.keys(toClear).forEach(function (key) {
        var parts = key.split(',');
        var cx = Number(parts[0]);
        var cy = Number(parts[1]);
        var flv = grid[cy][cx];
        grid[cy][cx] = -1;
        var p = boardCellToXY(cx, cy);
        clearFlashes.push({ gx: cx, gy: cy, flavor: flv >= 0 ? flv : 0, t: 0, maxT: 0.34 });
        var fcol = Art.FLAVORS[(flv >= 0 ? flv : 0) % Art.FLAVORS.length];
        spawnParticles(p.x + CELL_SIZE / 2, p.y + CELL_SIZE / 2, fcol.fillTop, 6);
        spawnParticles(p.x + CELL_SIZE / 2, p.y + CELL_SIZE / 2, '#ffe066', 2);
      });

      var comboMult = clearedLines >= 2 ? clearedLines : 1;
      var streakBonus = streak >= 2 ? (streak - 1) * 15 : 0;
      clearPts = clearedLines * 40 * comboMult + streakBonus;
      score += clearPts;

      var coinsGain = clearedLines * 4 + (clearedLines >= 2 ? 6 : 0) + (streak >= 2 ? 3 : 0);
      profile.coins += coinsGain;
      runCoins += coinsGain;

      AudioSys.playClear(clearedLines, streak);
      shakeTimer = clearedLines >= 2 ? 0.24 : 0.14;
      shakeAmp = clearedLines >= 2 ? 5.5 : 2.8;
      catCheerTimer = clearedLines >= 2 ? 1.8 : 1.1;
      catSpeech = clearedLines >= 2 ? t('combo', { n: clearedLines }) : t('catCheer');
      catSpeechTimer = 1.6;

      var midX = cxSum / placedCount;
      var midY = cySum / placedCount;
      spawnFloatText(midX, midY - 12, '+' + (placePts + clearPts), '#fff8b8', clearedLines >= 2 ? 1.3 : 1.1);
      if (clearedLines >= 2) {
        spawnFloatText(LOGICAL_W / 2, BOARD_Y + BOARD_SIZE * 0.45, t('combo', { n: clearedLines }), '#ffdf5e', 1.45);
        if (SDK && SDK.happyTime) SDK.happyTime(0.8);
      } else if (streak >= 2) {
        spawnFloatText(LOGICAL_W / 2, BOARD_Y + BOARD_SIZE * 0.42, t('streak', { n: streak }), '#ff9a5a', 1.25);
      }

      // Check empty board perfect bake bonus!
      var emptyBoard = true;
      for (var er = 0; er < GRID_N && emptyBoard; er++) {
        for (var ec = 0; ec < GRID_N; ec++) {
          if (grid[er][ec] !== -1) { emptyBoard = false; break; }
        }
      }
      if (emptyBoard) {
        score += 200;
        profile.coins += 25;
        runCoins += 25;
        showToast(t('perfect'));
        spawnFloatText(LOGICAL_W / 2, BOARD_Y + BOARD_SIZE * 0.52, '+200 ✨', '#fff3a0', 1.5);
      }
    } else {
      streak = 0;
      spawnFloatText(cxSum / placedCount, cySum / placedCount - 8, '+' + placePts, '#fff4dc', 0.95);
    }

    // Update best score
    var bestKey = mode === 'daily' ? 'bestDaily' : 'bestClassic';
    if (score > profile[bestKey]) {
      if (!newBestTriggered && profile[bestKey] > 0) {
        newBestTriggered = true;
        showToast(t('newBest'));
      }
      profile[bestKey] = score;
    }

    // Advance Bakery Orders
    advanceOrder('place', 1);
    advanceOrder('score', placePts + clearPts);
    if (clearedLines > 0) {
      advanceOrder('lines', clearedLines);
      if (clearedLines >= 2) advanceOrder('multi', 1);
      if (fullCols.length > 0) advanceOrder('cols', fullCols.length);
      if (streak > 0) advanceOrder('streak', streak);
    }

    // Refill tray when all 3 pieces placed
    if (tray.every(function (p) { return p === null; })) {
      generateTray();
    }

    saveProfile();
    updateHud();
    checkDailyGoal();
    checkNoMoves();
    return true;
  }

  function checkNoMoves() {
    if (gameOver) return;
    var remaining = tray.filter(function (p) { return p !== null; });
    if (remaining.length === 0) return;
    var anyPossible = remaining.some(function (p) { return fitsAnywhere(p.shape); });
    if (!anyPossible) {
      gameOver = true;
      AudioSys.playGameOver();
      if (SDK && SDK.gameplayStop) SDK.gameplayStop();
      openGameOverModal();
    }
  }

  function openGameOverModal() {
    var bestVal = mode === 'daily' ? profile.bestDaily : profile.bestClassic;
    $('go-score').textContent = score.toLocaleString();
    $('go-best').textContent = bestVal.toLocaleString();
    $('go-lines').textContent = String(linesCleared);
    $('go-coins').textContent = '+' + runCoins + ' 🪙';
    $('btn-revive').disabled = revivedThisRun;
    $('btn-double-coins').disabled = doubledThisRun || runCoins <= 0;
    $('modal-gameover').classList.remove('hidden');
  }

  function startNewRun(newMode, showAd) {
    var doReset = function () {
      if (newMode) mode = newMode;
      rng = mode === 'daily' ? makeRng(seedFromDate(todayKey())) : Math.random;
      grid = makeEmptyGrid();
      tray = [null, null, null];
      trayCount = 0;
      score = 0;
      runCoins = 0;
      linesCleared = 0;
      streak = 0;
      maxStreak = 0;
      maxCombo = 1;
      revivedThisRun = false;
      doubledThisRun = false;
      dailyWonThisRun = false;
      dailyDoubled = false;
      gameOver = false;
      newBestTriggered = false;
      hammerMode = false;
      selectedSlot = -1;
      drag = null;
      hoverCell = null;
      particles = [];
      floatTexts = [];
      clearFlashes = [];
      catCheerTimer = 0.5;
      catSpeech = t('catIdle');
      catSpeechTimer = 2.4;

      $('modal-gameover').classList.add('hidden');
      $('modal-daily').classList.add('hidden');
      setHammerMode(false);
      generateTray();
      updateHud();
      if (SDK && SDK.gameplayStart) SDK.gameplayStart();
    };

    if (showAd && SDK && SDK.showInterstitial) {
      SDK.showInterstitial('restart', { minGapMs: INTERSTITIAL_GAP_MS }).then(doReset, doReset);
    } else {
      doReset();
    }
  }

  function setHammerMode(on) {
    hammerMode = !!on;
    $('hammer-banner').classList.toggle('hidden', !hammerMode);
    $('btn-hammer').classList.toggle('active', hammerMode);
    $('m-btn-hammer').classList.toggle('active', hammerMode);
    if (hammerMode) {
      catSpeech = t('catHammer');
      catSpeechTimer = 3.0;
    }
  }

  function useHammerAt(gx, gy) {
    var removed = 0;
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        var cx = gx + dx;
        var cy = gy + dy;
        if (cx >= 0 && cy >= 0 && cx < GRID_N && cy < GRID_N && grid[cy][cx] !== -1) {
          var flv = grid[cy][cx];
          grid[cy][cx] = -1;
          removed++;
          var pos = boardCellToXY(cx, cy);
          clearFlashes.push({ gx: cx, gy: cy, flavor: flv, t: 0, maxT: 0.32 });
          spawnParticles(pos.x + CELL_SIZE / 2, pos.y + CELL_SIZE / 2, '#ffe066', 5);
        }
      }
    }
    AudioSys.playHammer();
    shakeTimer = 0.22;
    shakeAmp = 5;
    catCheerTimer = 1.1;
    setHammerMode(false);
    showToast(t('hammerDone'));
    if (removed > 0) {
      score += removed * 10;
      updateHud();
      saveProfile();
    }
  }

  // Rewarded ad boosters
  function triggerReroll() {
    if (gameOver) return;
    AudioSys.unlock();
    var p = SDK && SDK.showRewarded ? SDK.showRewarded('reroll_tray') : Promise.resolve({ rewarded: true });
    p.then(function (res) {
      if (res && res.rewarded) {
        generateTray();
        selectedSlot = -1;
        AudioSys.playRefresh();
        catCheerTimer = 1.0;
        showToast(t('refreshed'));
        checkNoMoves();
      }
    });
  }

  function triggerHammer() {
    if (gameOver) return;
    if (hammerMode) { setHammerMode(false); return; }
    AudioSys.unlock();
    var p = SDK && SDK.showRewarded ? SDK.showRewarded('hammer_clear') : Promise.resolve({ rewarded: true });
    p.then(function (res) {
      if (res && res.rewarded) {
        setHammerMode(true);
      }
    });
  }

  function triggerRevive() {
    if (!gameOver || revivedThisRun) return;
    AudioSys.unlock();
    var p = SDK && SDK.showRewarded ? SDK.showRewarded('revive_clear') : Promise.resolve({ rewarded: true });
    p.then(function (res) {
      if (res && res.rewarded) {
        revivedThisRun = true;
        gameOver = false;
        // Clear center 4x4 (rows 2..5, cols 2..5)
        for (var r = 2; r <= 5; r++) {
          for (var c = 2; c <= 5; c++) {
            if (grid[r][c] !== -1) {
              var pos = boardCellToXY(c, r);
              clearFlashes.push({ gx: c, gy: r, flavor: grid[r][c], t: 0, maxT: 0.35 });
              spawnParticles(pos.x + CELL_SIZE / 2, pos.y + CELL_SIZE / 2, '#ffe066', 4);
              grid[r][c] = -1;
            }
          }
        }
        $('modal-gameover').classList.add('hidden');
        AudioSys.playOrderComplete();
        shakeTimer = 0.25;
        shakeAmp = 5;
        catCheerTimer = 1.5;
        showToast(t('revived'));
        if (SDK && SDK.gameplayStart) SDK.gameplayStart();
      }
    });
  }

  function triggerDoubleCoins() {
    if (doubledThisRun || runCoins <= 0) return;
    AudioSys.unlock();
    var p = SDK && SDK.showRewarded ? SDK.showRewarded('double_coins') : Promise.resolve({ rewarded: true });
    p.then(function (res) {
      if (res && res.rewarded) {
        doubledThisRun = true;
        var bonus = runCoins;
        profile.coins += bonus;
        runCoins += bonus;
        $('go-coins').textContent = '+' + runCoins + ' 🪙';
        $('btn-double-coins').disabled = true;
        AudioSys.playOrderComplete();
        showToast(t('doubled', { n: bonus }));
        saveProfile();
        updateHud();
      }
    });
  }

  function triggerDailyDouble() {
    if (dailyDoubled) return;
    AudioSys.unlock();
    var p = SDK && SDK.showRewarded ? SDK.showRewarded('double_coins') : Promise.resolve({ rewarded: true });
    p.then(function (res) {
      if (res && res.rewarded) {
        dailyDoubled = true;
        profile.coins += DAILY_REWARD;
        runCoins += DAILY_REWARD;
        $('btn-daily-double').disabled = true;
        AudioSys.playOrderComplete();
        showToast(t('doubled', { n: DAILY_REWARD }));
        saveProfile();
        updateHud();
      }
    });
  }

  // Shop UI
  function renderShop() {
    $('shop-coins').textContent = String(profile.coins);
    $('tab-skins').classList.toggle('active', shopTab === 'skins');
    $('tab-themes').classList.toggle('active', shopTab === 'themes');
    var container = $('shop-grid');
    container.innerHTML = '';

    var items = shopTab === 'skins' ? Art.SKINS : Art.THEMES;
    items.forEach(function (item) {
      var owned = shopTab === 'skins'
        ? profile.ownedSkins.indexOf(item.id) !== -1
        : profile.ownedThemes.indexOf(item.id) !== -1;
      var equipped = shopTab === 'skins' ? profile.skin === item.id : profile.theme === item.id;

      var card = document.createElement('div');
      card.className = 'shop-item' + (equipped ? ' equipped' : '');

      var cv = document.createElement('canvas');
      cv.width = 64;
      cv.height = 64;
      var c2 = cv.getContext('2d');
      if (shopTab === 'skins') {
        Art.drawCatBaker(c2, 32, 38, 0.72, item.id, 0, 0);
      } else {
        Art.drawThemePreview(c2, 64, 64, item);
      }

      var name = document.createElement('div');
      name.className = 'shop-item-name';
      name.textContent = profile.lang === 'zh' ? item.zh : item.en;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shop-item-btn' + (equipped ? ' equipped' : (owned ? ' owned' : ''));
      if (equipped) {
        btn.textContent = t('equipped');
        btn.disabled = true;
      } else if (owned) {
        btn.textContent = t('equip');
      } else {
        btn.textContent = item.price + ' 🪙';
        if (profile.coins < item.price) btn.disabled = true;
      }

      btn.addEventListener('click', function () {
        AudioSys.unlock();
        if (!owned) {
          if (profile.coins < item.price) return;
          profile.coins -= item.price;
          if (shopTab === 'skins') profile.ownedSkins.push(item.id);
          else profile.ownedThemes.push(item.id);
        }
        if (shopTab === 'skins') profile.skin = item.id;
        else profile.theme = item.id;
        AudioSys.playOrderComplete();
        saveProfile();
        applyThemeCss();
        updateHud();
        renderShop();
      });

      card.appendChild(cv);
      card.appendChild(name);
      card.appendChild(btn);
      container.appendChild(card);
    });
  }

  function renderFlavorMenu() {
    var list = $('flavor-list');
    if (!list) return;
    list.innerHTML = '';
    Art.FLAVORS.forEach(function (fl, idx) {
      var row = document.createElement('div');
      row.className = 'flavor-item';
      var cv = document.createElement('canvas');
      cv.width = 28;
      cv.height = 28;
      Art.drawBlock(cv.getContext('2d'), 2, 2, 24, idx);
      var lbl = document.createElement('span');
      lbl.className = 'flavor-name';
      lbl.textContent = profile.lang === 'zh' ? fl.zh : fl.en;
      row.appendChild(cv);
      row.appendChild(lbl);
      list.appendChild(row);
    });
  }

  function applyThemeCss() {
    var th = Art.getTheme(profile.theme);
    document.documentElement.style.setProperty('--bg-top', th.bgTop);
    document.documentElement.style.setProperty('--bg-bottom', th.bgBottom);
  }

  function applyLanguage() {
    document.documentElement.lang = profile.lang === 'zh' ? 'zh-CN' : 'en';
    $('ui-title').textContent = t('title');
    $('ui-subtitle').textContent = t('subtitle');
    $('lbl-score').textContent = t('score');
    $('lbl-best').textContent = t('best');
    $('lbl-order').textContent = t('orderTitle');
    $('lbl-lines').textContent = t('linesCleared');
    $('lbl-streak').textContent = t('bestStreak');
    $('lbl-daily-goal').textContent = t('dailyGoal');
    $('lbl-boosters').textContent = t('boosters');
    $('lbl-reroll').textContent = t('reroll');
    $('lbl-hammer').textContent = t('hammer');
    $('sub-reroll').textContent = t('watchAd');
    $('sub-hammer').textContent = t('watchAd');
    $('lbl-hammer-hint').textContent = t('hammerHint');
    $('m-lbl-reroll').textContent = t('mReroll');
    $('m-lbl-hammer').textContent = t('mHammer');
    $('lbl-flavors').textContent = t('flavors');
    $('lbl-tips-title').textContent = t('tipsTitle');
    $('tip-1').textContent = t('tip1');
    $('tip-2').textContent = t('tip2');
    $('tip-3').textContent = t('tip3');
    $('lbl-controls').textContent = t('controls');
    $('lbl-shop-title').textContent = t('shopTitle');
    $('tab-skins').textContent = t('tabSkins');
    $('tab-themes').textContent = t('tabThemes');
    $('lbl-go-title').textContent = t('goTitle');
    $('lbl-go-sub').textContent = t('goSub');
    $('lbl-go-score').textContent = t('goScore');
    $('lbl-go-best').textContent = t('goBest');
    $('lbl-go-lines').textContent = t('goLines');
    $('lbl-go-coins').textContent = t('goCoins');
    $('lbl-revive').textContent = t('revive');
    $('lbl-double').textContent = t('doubleCoins');
    $('lbl-play-again').textContent = t('playAgain');
    $('lbl-daily-win').textContent = t('dailyWin');
    $('lbl-daily-sub').textContent = t('dailySub');
    $('lbl-daily-double').textContent = t('dailyDouble');
    $('lbl-daily-continue').textContent = t('dailyContinue');
    $('btn-lang').textContent = t('langBtn');
    renderFlavorMenu();
    updateHud();
  }

  function updateHud() {
    var bestVal = mode === 'daily' ? profile.bestDaily : profile.bestClassic;
    $('val-score').textContent = score.toLocaleString();
    $('val-best').textContent = bestVal.toLocaleString();
    $('val-coins').textContent = String(profile.coins);
    $('val-lines').textContent = String(linesCleared);
    $('val-streak').textContent = String(maxStreak);

    // Mode labels
    $('lbl-mode-card').textContent = mode === 'daily' ? t('dailyMode') : t('classicMode');
    $('btn-mode').textContent = mode === 'daily' ? t('btnClassic') : t('btnDaily');
    $('btn-mode').classList.toggle('daily-active', mode === 'daily');
    $('m-lbl-mode').textContent = mode === 'daily' ? t('mClassic') : t('mDaily');
    $('daily-goal-box').classList.toggle('hidden', mode !== 'daily');
    if (mode === 'daily') {
      var pct = Math.min(100, Math.round((score / DAILY_TARGET) * 100));
      $('daily-bar').style.width = pct + '%';
    }

    // Streak badge
    var showStreak = streak >= 2;
    $('streak-badge').classList.toggle('hidden', !showStreak);
    $('streak-badge').textContent = t('streak', { n: streak });
    $('m-streak-box').classList.toggle('hidden', !showStreak);
    $('m-streak-val').textContent = String(streak);

    // Bakery Order
    var ord = ORDERS[orderIdx] || ORDERS[0];
    var ordText = profile.lang === 'zh' ? ord.zh : ord.en;
    var progClamped = Math.min(orderProgress, ord.target);
    $('order-icon').textContent = ord.icon;
    $('order-desc').textContent = ordText;
    $('order-reward').textContent = '+' + ord.reward + ' 🪙';
    $('order-progress').textContent = progClamped + ' / ' + ord.target;
    $('order-bar').style.width = Math.round((progClamped / ord.target) * 100) + '%';

    $('m-order-icon').textContent = ord.icon;
    $('m-order-desc').textContent = ordText;
    $('m-order-prog').textContent = progClamped + '/' + ord.target;
    $('m-order-rew').textContent = '+' + ord.reward + '🪙';
  }

  // Pointer & Canvas coordinates
  function clientToLogical(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_H
    };
  }

  function slotAt(lx, ly) {
    if (ly < RACK_Y - 12 || ly > RACK_Y + RACK_H + 14) return -1;
    if (lx < RACK_X - 8 || lx > RACK_X + RACK_W + 8) return -1;
    var idx = Math.floor((lx - RACK_X) / SLOT_W);
    if (idx < 0 || idx > 2) return -1;
    return tray[idx] ? idx : -1;
  }

  function boardCellAt(lx, ly) {
    var gx = Math.floor((lx - (BOARD_X + BOARD_PAD)) / STEP);
    var gy = Math.floor((ly - (BOARD_Y + BOARD_PAD)) / STEP);
    if (gx < 0 || gy < 0 || gx >= GRID_N || gy >= GRID_N) return null;
    return { gx: gx, gy: gy };
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (gameOver || isPaused) return;
    AudioSys.unlock();
    var pt = clientToLogical(e.clientX, e.clientY);

    if (hammerMode) {
      var hc = boardCellAt(pt.x, pt.y);
      if (hc) useHammerAt(hc.gx, hc.gy);
      return;
    }

    var slot = slotAt(pt.x, pt.y);
    if (slot !== -1) {
      var isTouch = e.pointerType === 'touch';
      var liftY = isTouch ? -76 : -20;
      drag = {
        slot: slot,
        piece: tray[slot],
        x: pt.x,
        y: pt.y + liftY,
        pointerId: e.pointerId,
        isTouch: isTouch,
        startX: pt.x,
        startY: pt.y,
        moved: false
      };
      hoverCell = findSnapCell(drag.piece, drag.x, drag.y);
      AudioSys.playPickup();
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
      return;
    }

    // Click-piece then click-board accessibility
    if (selectedSlot !== -1 && tray[selectedSlot]) {
      var snap = findSnapCell(tray[selectedSlot], pt.x, pt.y);
      if (snap && snap.valid) {
        placePiece(selectedSlot, snap.gx, snap.gy);
      } else {
        AudioSys.playInvalid();
      }
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (gameOver || isPaused) return;
    var pt = clientToLogical(e.clientX, e.clientY);

    if (hammerMode) {
      hammerHover = boardCellAt(pt.x, pt.y);
      return;
    }

    if (drag && drag.pointerId === e.pointerId) {
      if (Math.hypot(pt.x - drag.startX, pt.y - drag.startY) > 6) drag.moved = true;
      var liftY = drag.isTouch ? -76 : -20;
      drag.x = pt.x;
      drag.y = pt.y + liftY;
      hoverCell = findSnapCell(drag.piece, drag.x, drag.y);
    } else if (selectedSlot !== -1 && tray[selectedSlot]) {
      hoverCell = findSnapCell(tray[selectedSlot], pt.x, pt.y);
    }
  });

  function finishDrag(e) {
    if (!drag || (e && drag.pointerId !== drag.pointerId)) return;
    var d = drag;
    drag = null;

    if (!d.moved) {
      // Treat quick tap on a tray slot as selecting it for click-to-place
      selectedSlot = (selectedSlot === d.slot) ? -1 : d.slot;
      hoverCell = null;
      return;
    }

    var snap = findSnapCell(d.piece, d.x, d.y);
    if (snap && snap.valid) {
      placePiece(d.slot, snap.gx, snap.gy);
    } else {
      hoverCell = null;
      AudioSys.playInvalid();
    }
  }

  canvas.addEventListener('pointerup', finishDrag);
  canvas.addEventListener('pointercancel', function () {
    drag = null;
    hoverCell = null;
  });

  // Rendering
  function resizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawPieceCentered(piece, cx, cy, cellSize, gap, alpha) {
    var step = cellSize + gap;
    var pw = piece.w * step - gap;
    var ph = piece.h * step - gap;
    var ox = cx - pw / 2;
    var oy = cy - ph / 2;
    for (var i = 0; i < piece.shape.cells.length; i++) {
      var bx = ox + piece.shape.cells[i][0] * step;
      var by = oy + piece.shape.cells[i][1] * step;
      Art.drawBlock(ctx, bx, by, cellSize, piece.flavor, alpha, false);
    }
  }

  function render() {
    var theme = Art.getTheme(profile.theme);

    ctx.save();
    // Screen micro-shake
    if (shakeTimer > 0) {
      var sx = (Math.random() * 2 - 1) * shakeAmp;
      var sy = (Math.random() * 2 - 1) * shakeAmp;
      ctx.translate(sx, sy);
    }

    // Warm bakery background
    var bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Striped bakery awning
    Art.drawAwning(ctx, LOGICAL_W, 34, theme);

    // Animated Cat Baker perched above the wooden tray
    Art.drawCatBaker(ctx, 108, 70, 0.84, profile.skin, timeSec, catCheerTimer);

    // Speech / status bubble beside Cat Baker
    var bubbleText = (catSpeechTimer > 0 && catSpeech) ? catSpeech : (hammerMode ? t('catHammer') : t('catIdle'));
    ctx.save();
    ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
    ctx.strokeStyle = theme.rackBorder;
    ctx.lineWidth = 2;
    Art.roundRect(ctx, 162, 46, 270, 42, 14);
    ctx.fill();
    ctx.stroke();
    // Bubble tail
    ctx.beginPath();
    ctx.moveTo(163, 62);
    ctx.lineTo(151, 68);
    ctx.lineTo(163, 74);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4d2e1b';
    ctx.font = 'bold 14px "Trebuchet MS", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(bubbleText, 297, 67);
    ctx.restore();

    // 8x8 Warm Wooden Bakery Tray
    ctx.save();
    // Tray outer shadow
    ctx.fillStyle = 'rgba(72, 36, 12, 0.22)';
    Art.roundRect(ctx, BOARD_X + 3, BOARD_Y + 6, BOARD_SIZE, BOARD_SIZE, 20);
    ctx.fill();
    // Outer wood frame
    ctx.fillStyle = theme.trayOuter;
    ctx.strokeStyle = theme.trayBorder;
    ctx.lineWidth = 3;
    Art.roundRect(ctx, BOARD_X, BOARD_Y, BOARD_SIZE, BOARD_SIZE, 18);
    ctx.fill();
    ctx.stroke();
    // Inner tray recess
    ctx.fillStyle = theme.trayInner;
    Art.roundRect(ctx, BOARD_X + 6, BOARD_Y + 6, BOARD_SIZE - 12, BOARD_SIZE - 12, 13);
    ctx.fill();

    // Subtle wood grain lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    for (var wg = 0; wg < 5; wg++) {
      var wy = BOARD_Y + 34 + wg * 76;
      ctx.beginPath();
      ctx.moveTo(BOARD_X + 10, wy);
      ctx.lineTo(BOARD_X + BOARD_SIZE - 10, wy);
      ctx.stroke();
    }

    // Highlight lookup for rows/cols that will clear
    var clearRowSet = {};
    var clearColSet = {};
    if (hoverCell && hoverCell.valid) {
      hoverCell.clearRows.forEach(function (r) { clearRowSet[r] = true; });
      hoverCell.clearCols.forEach(function (c) { clearColSet[c] = true; });
    }

    // Grid slots & placed blocks
    for (var r = 0; r < GRID_N; r++) {
      for (var c = 0; c < GRID_N; c++) {
        var pos = boardCellToXY(c, r);
        var willClear = !!(clearRowSet[r] || clearColSet[c]);

        ctx.fillStyle = theme.slotFill;
        Art.roundRect(ctx, pos.x, pos.y, CELL_SIZE, CELL_SIZE, 9);
        ctx.fill();
        ctx.fillStyle = theme.slotInner;
        Art.roundRect(ctx, pos.x + 2, pos.y + 2, CELL_SIZE - 4, CELL_SIZE - 4, 7);
        ctx.fill();

        if (grid[r][c] !== -1) {
          Art.drawBlock(ctx, pos.x, pos.y, CELL_SIZE, grid[r][c], 1, willClear);
        } else if (willClear) {
          ctx.fillStyle = 'rgba(255, 240, 130, 0.35)';
          Art.roundRect(ctx, pos.x + 1, pos.y + 1, CELL_SIZE - 2, CELL_SIZE - 2, 8);
          ctx.fill();
        }
      }
    }

    // Glowing line-clear highlight bars
    if (hoverCell && hoverCell.valid && (hoverCell.clearRows.length > 0 || hoverCell.clearCols.length > 0)) {
      var pulse = 0.45 + Math.sin(timeSec * 12) * 0.2;
      ctx.save();
      ctx.strokeStyle = theme.glow;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = pulse + 0.35;
      hoverCell.clearRows.forEach(function (rr) {
        var rp = boardCellToXY(0, rr);
        Art.roundRect(ctx, rp.x - 2, rp.y - 2, GRID_N * STEP - CELL_GAP + 4, CELL_SIZE + 4, 11);
        ctx.stroke();
      });
      hoverCell.clearCols.forEach(function (cc) {
        var cp = boardCellToXY(cc, 0);
        Art.roundRect(ctx, cp.x - 2, cp.y - 2, CELL_SIZE + 4, GRID_N * STEP - CELL_GAP + 4, 11);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Ghost preview on board
    var activePiece = drag ? drag.piece : (selectedSlot !== -1 ? tray[selectedSlot] : null);
    if (activePiece && hoverCell && hoverCell.valid) {
      for (var gi = 0; gi < activePiece.shape.cells.length; gi++) {
        var gx = hoverCell.gx + activePiece.shape.cells[gi][0];
        var gy = hoverCell.gy + activePiece.shape.cells[gi][1];
        var gp = boardCellToXY(gx, gy);
        Art.drawBlock(ctx, gp.x, gp.y, CELL_SIZE, activePiece.flavor, 0.56, true);
      }
    }

    // Hammer 3x3 target reticle
    if (hammerMode && hammerHover) {
      var hPulse = 0.55 + Math.sin(timeSec * 10) * 0.25;
      ctx.save();
      for (var hdy = -1; hdy <= 1; hdy++) {
        for (var hdx = -1; hdx <= 1; hdx++) {
          var hx = hammerHover.gx + hdx;
          var hy = hammerHover.gy + hdy;
          if (hx < 0 || hy < 0 || hx >= GRID_N || hy >= GRID_N) continue;
          var hp = boardCellToXY(hx, hy);
          ctx.fillStyle = 'rgba(235, 76, 92, ' + (0.28 * hPulse) + ')';
          ctx.strokeStyle = '#ff4d5e';
          ctx.lineWidth = 2.5;
          Art.roundRect(ctx, hp.x, hp.y, CELL_SIZE, CELL_SIZE, 9);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Line-clear flash animations
    for (var fi = 0; fi < clearFlashes.length; fi++) {
      var fl = clearFlashes[fi];
      var prog = fl.t / fl.maxT;
      var fp = boardCellToXY(fl.gx, fl.gy);
      var shrink = (1 - prog * 0.45) * CELL_SIZE;
      var off = (CELL_SIZE - shrink) / 2;
      Art.drawBlock(ctx, fp.x + off, fp.y + off, shrink, fl.flavor, Math.max(0, 1 - prog), true);
    }
    ctx.restore();

    // 3-Slot Pastry Cooling Rack (Piece Tray)
    ctx.save();
    ctx.fillStyle = theme.rackBg;
    ctx.strokeStyle = theme.rackBorder;
    ctx.lineWidth = 2.5;
    Art.roundRect(ctx, RACK_X, RACK_Y, RACK_W, RACK_H, 18);
    ctx.fill();
    ctx.stroke();

    // Rack dividers & pieces
    for (var s = 0; s < 3; s++) {
      var slotCx = RACK_X + s * SLOT_W + SLOT_W / 2;
      var slotCy = RACK_Y + RACK_H / 2;
      if (s > 0) {
        ctx.strokeStyle = 'rgba(130, 82, 40, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(RACK_X + s * SLOT_W, RACK_Y + 18);
        ctx.lineTo(RACK_X + s * SLOT_W, RACK_Y + RACK_H - 18);
        ctx.stroke();
      }
      if (selectedSlot === s && tray[s]) {
        ctx.fillStyle = 'rgba(255, 232, 130, 0.45)';
        ctx.strokeStyle = '#e57a3c';
        ctx.lineWidth = 2.5;
        Art.roundRect(ctx, RACK_X + s * SLOT_W + 6, RACK_Y + 8, SLOT_W - 12, RACK_H - 16, 14);
        ctx.fill();
        ctx.stroke();
      }
      var p = tray[s];
      if (!p) continue;
      if (drag && drag.slot === s) continue;

      var canFitNow = fitsAnywhere(p.shape);
      var maxSpan = Math.max(p.w, p.h);
      var trayCell = maxSpan >= 4 ? 24 : (maxSpan === 3 ? 28 : 32);
      drawPieceCentered(p, slotCx, slotCy, trayCell, 2, canFitNow ? 1 : 0.42);
    }
    ctx.restore();

    // Actively dragged piece floating smoothly
    if (drag && drag.piece) {
      drawPieceCentered(drag.piece, drag.x, drag.y, CELL_SIZE * 0.94, CELL_GAP, 0.96);
    }

    // Particles
    for (var pi = 0; pi < particles.length; pi++) {
      var pt = particles[pi];
      var a = Math.max(0, 1 - pt.t / pt.maxT);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      if (pt.star) {
        Art.drawStar(ctx, pt.x, pt.y, pt.size * 1.15);
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating score / combo popups
    for (var ti = 0; ti < floatTexts.length; ti++) {
      var ft = floatTexts[ti];
      var fa = Math.max(0, 1 - ft.t / ft.maxT);
      ctx.save();
      ctx.globalAlpha = fa;
      ctx.font = '900 ' + Math.round(20 * ft.scale) + 'px "Trebuchet MS", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(77, 46, 27, 0.9)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  function step(dt) {
    timeSec += dt;
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
    if (catCheerTimer > 0) catCheerTimer = Math.max(0, catCheerTimer - dt);
    if (catSpeechTimer > 0) catSpeechTimer = Math.max(0, catSpeechTimer - dt);

    for (var i = clearFlashes.length - 1; i >= 0; i--) {
      clearFlashes[i].t += dt;
      if (clearFlashes[i].t >= clearFlashes[i].maxT) clearFlashes.splice(i, 1);
    }
    for (var j = particles.length - 1; j >= 0; j--) {
      var p = particles[j];
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      if (p.t >= p.maxT) particles.splice(j, 1);
    }
    for (var k = floatTexts.length - 1; k >= 0; k--) {
      var ft = floatTexts[k];
      ft.t += dt;
      ft.y -= 44 * dt;
      if (ft.t >= ft.maxT) floatTexts.splice(k, 1);
    }
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    var dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    if (!isPaused) {
      step(dt);
      render();
    }
    rafId = requestAnimationFrame(loop);
  }

  // Bind UI buttons
  function bindUI() {
    $('btn-lang').addEventListener('click', function () {
      AudioSys.unlock();
      profile.lang = profile.lang === 'en' ? 'zh' : 'en';
      saveProfile();
      applyLanguage();
      if (!$('modal-shop').classList.contains('hidden')) renderShop();
    });

    $('btn-mute').addEventListener('click', function () {
      AudioSys.unlock();
      var next = !AudioSys.isMuted();
      AudioSys.setMuted(next);
      $('btn-mute').textContent = next ? '🔇' : '🔊';
    });

    $('btn-restart').addEventListener('click', function () {
      AudioSys.unlock();
      startNewRun(mode, true);
    });

    var toggleMode = function () {
      AudioSys.unlock();
      var nextMode = mode === 'classic' ? 'daily' : 'classic';
      startNewRun(nextMode, false);
    };
    $('btn-mode').addEventListener('click', toggleMode);
    $('m-btn-mode').addEventListener('click', toggleMode);

    $('btn-shop').addEventListener('click', function () {
      AudioSys.unlock();
      renderShop();
      $('modal-shop').classList.remove('hidden');
    });
    $('btn-shop-close').addEventListener('click', function () {
      $('modal-shop').classList.add('hidden');
    });
    $('tab-skins').addEventListener('click', function () { shopTab = 'skins'; renderShop(); });
    $('tab-themes').addEventListener('click', function () { shopTab = 'themes'; renderShop(); });

    $('btn-reroll').addEventListener('click', triggerReroll);
    $('m-btn-reroll').addEventListener('click', triggerReroll);
    $('btn-hammer').addEventListener('click', triggerHammer);
    $('m-btn-hammer').addEventListener('click', triggerHammer);
    $('btn-hammer-cancel').addEventListener('click', function () { setHammerMode(false); });

    $('btn-revive').addEventListener('click', triggerRevive);
    $('btn-double-coins').addEventListener('click', triggerDoubleCoins);
    $('btn-play-again').addEventListener('click', function () { startNewRun(mode, true); });

    $('btn-daily-double').addEventListener('click', triggerDailyDouble);
    $('btn-daily-continue').addEventListener('click', function () {
      $('modal-daily').classList.add('hidden');
    });

    window.addEventListener('resize', resizeCanvas);
  }

  // Expose compact read/test hook for verification
  global.ToastCatGame = {
    getState: function () {
      return {
        mode: mode,
        score: score,
        linesCleared: linesCleared,
        streak: streak,
        coins: profile.coins,
        lang: profile.lang,
        tray: tray.map(function (p) { return p ? p.shape.name : null; }),
        gameOver: gameOver
      };
    },
    placeFirstValid: function () {
      for (var s = 0; s < 3; s++) {
        if (!tray[s]) continue;
        for (var y = 0; y < GRID_N; y++) {
          for (var x = 0; x < GRID_N; x++) {
            if (canPlace(tray[s].shape, x, y)) {
              return placePiece(s, x, y);
            }
          }
        }
      }
      return false;
    },
    fillRowForClearTest: function () {
      // Fill row 7 except col 0..1 and put a 1x2 piece in slot 0 to verify line clear + combo
      for (var c = 0; c < GRID_N; c++) grid[7][c] = c % Art.FLAVORS.length;
      grid[7][0] = -1;
      grid[7][1] = -1;
      for (var r = 0; r < GRID_N; r++) grid[r][0] = r % Art.FLAVORS.length;
      grid[7][0] = -1;
      tray[0] = makePiece(SHAPES[1]); // 1x2
      return placePiece(0, 0, 7);
    }
  };

  // Boot with HuohuoSDK
  function boot() {
    resizeCanvas();
    bindUI();

    var initP = Promise.resolve();
    if (SDK) {
      SDK.gameLoadingStart();
      SDK.onPause(function () { isPaused = true; AudioSys.setPaused(true); });
      SDK.onResume(function () { isPaused = false; AudioSys.setPaused(false); });
      SDK.onHostMute(function (m) { AudioSys.setHostMuted(m); });
      initP = SDK.init({ saveKey: 'toast_cat_blocks_v1' });
    }

    initP.then(loadProfile).then(function () {
      orderIdx = profile.orderIdx % ORDERS.length;
      applyThemeCss();
      applyLanguage();
      startNewRun('classic', false);
      if (SDK) SDK.gameLoadingFinished();
      rafId = requestAnimationFrame(loop);
    });
  }

  boot();
})(window);
