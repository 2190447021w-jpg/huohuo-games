/* Sushi Cat Connect: Conveyor Link - Core Game Engine (HuohuoStudio) */
(function (global) {
  'use strict';

  var Art = global.SushiArt;
  var Audio = global.SushiAudio;
  var SDK = global.HuohuoSDK;

  var SAVE_KEY = 'sushi_cat_connect_v1';
  var INTERSTITIAL_COOLDOWN_MS = 75000;
  var COMBO_WINDOW_SEC = 4.6;

  // 36 escalating levels with classic Onet gravity shift mechanics
  var LEVELS = [
    // 1-3: Static warm-up
    { rows: 6, cols: 6, types: 6,  time: 95,  gravity: 'static' },
    { rows: 6, cols: 8, types: 8,  time: 110, gravity: 'static' },
    { rows: 6, cols: 8, types: 10, time: 115, gravity: 'static' },
    // 4-7: Shift Down
    { rows: 6, cols: 8, types: 9,  time: 110, gravity: 'down' },
    { rows: 6, cols: 8, types: 10, time: 110, gravity: 'down' },
    { rows: 8, cols: 8, types: 10, time: 130, gravity: 'down' },
    { rows: 8, cols: 8, types: 11, time: 130, gravity: 'down' },
    // 8-11: Shift Up
    { rows: 6, cols: 8, types: 10, time: 110, gravity: 'up' },
    { rows: 8, cols: 8, types: 10, time: 130, gravity: 'up' },
    { rows: 8, cols: 8, types: 11, time: 130, gravity: 'up' },
    { rows: 8, cols: 8, types: 12, time: 135, gravity: 'up' },
    // 12-15: Shift Left
    { rows: 6, cols: 8, types: 10, time: 110, gravity: 'left' },
    { rows: 8, cols: 8, types: 11, time: 130, gravity: 'left' },
    { rows: 8, cols: 8, types: 12, time: 135, gravity: 'left' },
    { rows: 8, cols: 10, types: 12, time: 155, gravity: 'left' },
    // 16-19: Shift Right
    { rows: 6, cols: 8, types: 10, time: 110, gravity: 'right' },
    { rows: 8, cols: 8, types: 11, time: 130, gravity: 'right' },
    { rows: 8, cols: 8, types: 12, time: 135, gravity: 'right' },
    { rows: 8, cols: 10, types: 12, time: 155, gravity: 'right' },
    // 20-24: Split Outward
    { rows: 6, cols: 8, types: 10, time: 115, gravity: 'split_v' },
    { rows: 8, cols: 8, types: 11, time: 135, gravity: 'split_h' },
    { rows: 8, cols: 8, types: 12, time: 135, gravity: 'split_v' },
    { rows: 8, cols: 10, types: 12, time: 155, gravity: 'split_h' },
    { rows: 8, cols: 10, types: 13, time: 160, gravity: 'split_v' },
    // 25-29: Pull Inward
    { rows: 6, cols: 8, types: 11, time: 115, gravity: 'pull_v' },
    { rows: 8, cols: 8, types: 12, time: 135, gravity: 'pull_h' },
    { rows: 8, cols: 8, types: 12, time: 135, gravity: 'pull_v' },
    { rows: 8, cols: 10, types: 13, time: 160, gravity: 'pull_h' },
    { rows: 8, cols: 10, types: 13, time: 160, gravity: 'pull_v' },
    // 30-36: Master Conveyor Mix
    { rows: 8, cols: 10, types: 13, time: 155, gravity: 'down' },
    { rows: 8, cols: 10, types: 13, time: 155, gravity: 'up' },
    { rows: 8, cols: 10, types: 14, time: 160, gravity: 'left' },
    { rows: 8, cols: 10, types: 14, time: 160, gravity: 'right' },
    { rows: 8, cols: 10, types: 14, time: 160, gravity: 'split_v' },
    { rows: 8, cols: 10, types: 14, time: 160, gravity: 'pull_h' },
    { rows: 8, cols: 10, types: 14, time: 165, gravity: 'split_h' }
  ];

  var GRAVITY_LABELS = {
    static:  { en: 'STATIC',     zh: '静止模式' },
    down:    { en: 'SHIFT ↓',    zh: '向下滑动' },
    up:      { en: 'SHIFT ↑',    zh: '向上滑动' },
    left:    { en: 'SHIFT ←',    zh: '向左传送' },
    right:   { en: 'SHIFT →',    zh: '向右传送' },
    split_v: { en: 'SPLIT ↕',    zh: '上下分离' },
    split_h: { en: 'SPLIT ↔',    zh: '左右分离' },
    pull_v:  { en: 'PULL ⇅',     zh: '上下聚拢' },
    pull_h:  { en: 'PULL ⇄',     zh: '左右聚拢' }
  };

  var I18N = {
    en: {
      title: 'Sushi Cat Connect',
      subtitle: 'Conveyor Link',
      level: 'LEVEL',
      wave: 'WAVE',
      score: 'SCORE',
      best: 'BEST',
      endless: 'Endless',
      levels: 'Levels',
      stageCard: 'SUSHI CONVEYOR',
      endlessCard: 'ENDLESS CONVEYOR',
      pairsLeft: 'Pairs Left',
      comboBest: 'Best Combo',
      time: 'TIME',
      comboBar: 'COMBO',
      boosters: 'CHEF BOOSTERS',
      hint: 'Hint Pair',
      shuffle: 'Shuffle Board',
      freeze: 'Freeze +30s',
      watchAd: '🎬 Watch Ad',
      mHint: 'Hint',
      mShuffle: 'Shuffle',
      mFreeze: '+30s',
      menuTitle: 'SUSHI MENU',
      tipsTitle: 'CHEF TIPS',
      tip1: 'Connect matching sushi tiles with up to 2 bends (3 lines).',
      tip2: 'Paths can wrap around the outer edge of the board!',
      tip3: 'Chain quick matches to grow your Combo multiplier & bonus time.',
      controls: 'Tap or click two matching tiles · Auto-shuffles if no moves remain',
      shopTitle: 'Cat Sushi Bar Shop',
      tabSkins: 'Cat Chefs',
      tabThemes: 'Bar Themes',
      equip: 'Equip',
      equipped: 'Equipped',
      buy: 'Buy',
      notEnough: 'Not enough coins!',
      clearTitle: 'Order Complete!',
      clearSub: 'Chef Cat is thrilled with your service!',
      clScore: 'SCORE',
      clTime: 'TIME BONUS',
      clCombo: 'MAX COMBO',
      clCoins: 'COINS',
      clDouble: 'Double Level Coins',
      nextLevel: 'Next Level',
      goTitle: "Time's Up!",
      goSub: 'The conveyor belt paused for a breather.',
      goLevel: 'LEVEL',
      reviveTime: 'Add +30s & Continue',
      goDouble: 'Double Run Coins',
      playAgain: 'Retry Level',
      langBtn: '中文',
      autoShuffle: 'No moves! Free Auto-Shuffle!',
      hintShown: 'Hint highlighted!',
      shuffled: 'Board shuffled!',
      frozen: 'Timer frozen & +30s!',
      doubled: 'Coins doubled!',
      waveCleared: 'Wave Cleared! +20s Bonus!',
      adSkipped: 'Ad not completed.'
    },
    zh: {
      title: '喵喵寿司连连看',
      subtitle: '回转传送带',
      level: '关卡',
      wave: '波次',
      score: '得分',
      best: '最高',
      endless: '无尽模式',
      levels: '闯关模式',
      stageCard: '回转寿司台',
      endlessCard: '无尽回转模式',
      pairsLeft: '剩余配对',
      comboBest: '最高连击',
      time: '剩余时间',
      comboBar: '连击槽',
      boosters: '主厨道具',
      hint: '提示一对',
      shuffle: '重排棋盘',
      freeze: '冰冻 +30秒',
      watchAd: '🎬 看广告免费用',
      mHint: '提示',
      mShuffle: '重排',
      mFreeze: '+30秒',
      menuTitle: '寿司图鉴',
      tipsTitle: '主厨秘籍',
      tip1: '连接两块相同寿司，折线不超过 2 次（最多 3 条直线）。',
      tip2: '连线可以从棋盘外圈边缘绕过去！',
      tip3: '快速连续消除叠加连击倍率，还能获得额外加时。',
      controls: '点击两块相同寿司即可连线消除 · 无解时自动免费洗牌',
      shopTitle: '喵喵寿司店商店',
      tabSkins: '主厨猫皮肤',
      tabThemes: '吧台主题',
      equip: '穿戴',
      equipped: '已装备',
      buy: '购买',
      notEnough: '金币不足！',
      clearTitle: '出餐完成！',
      clearSub: '大将猫对你的手速非常满意！',
      clScore: '本局得分',
      clTime: '时间加分',
      clCombo: '最高连击',
      clCoins: '获得金币',
      clDouble: '本关金币翻倍',
      nextLevel: '下一关',
      goTitle: '时间到啦！',
      goSub: '回转寿司带先歇一会儿。',
      goLevel: '当前关卡',
      reviveTime: '加 30 秒继续玩',
      goDouble: '本局金币翻倍',
      playAgain: '重新挑战',
      langBtn: 'EN',
      autoShuffle: '无路可走！已自动免费洗牌！',
      hintShown: '已高亮一对可连寿司！',
      shuffled: '棋盘已重新洗牌！',
      frozen: '计时冰冻并 +30 秒！',
      doubled: '金币已翻倍！',
      waveCleared: '本波清空！奖励 +20 秒！',
      adSkipped: '未完成观看广告。'
    }
  };

  // Persistent profile
  var profile = {
    bestScore: 0,
    endlessBest: 0,
    highestLevel: 1,
    coins: 60,
    skinId: 'calico',
    themeId: 'hinoki',
    ownedSkins: ['calico'],
    ownedThemes: ['hinoki'],
    lang: 'en',
    muted: false
  };

  // Runtime state
  var state = {
    mode: 'levels', // 'levels' | 'endless'
    levelIndex: 0,  // 0-based
    wave: 1,
    rows: 6,
    cols: 6,
    typesCount: 6,
    gravity: 'static',
    grid: [],       // padded (rows+2) x (cols+2); 0 = empty, 1..14 = sushiId+1
    score: 0,
    levelStartScore: 0,
    levelCoinsEarned: 0,
    coinsDoubledThisModal: false,
    timeLeft: 95,
    maxTime: 95,
    freezeTimer: 0,
    combo: 0,
    maxCombo: 1,
    comboTimer: 0,
    selected: null,     // { r, c }
    hintPair: null,     // [{ r, c }, { r, c }]
    activePaths: [],    // { pts, alpha, maxAlpha }
    particles: [],      // { x, y, vx, vy, color, r, life, maxLife }
    popups: [],         // { x, y, text, color, life, maxLife }
    shakeTiles: [],     // { r, c, timer }
    chefMood: 'idle',   // 'idle' | 'cheer' | 'oops'
    chefMoodTimer: 0,
    paused: false,
    ended: false,
    shopTab: 'skins',
    timeSec: 0,
    lastFrameTs: 0
  };

  // Canvas & layout metrics
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var layout = {
    w: 540,
    h: 620,
    headerH: 96,
    boardX: 28,
    boardY: 118,
    boardW: 484,
    boardH: 480,
    cellW: 60,
    cellH: 60,
    padX: 22,
    padY: 18
  };

  // DOM helpers
  function $(id) { return document.getElementById(id); }

  function t(key) {
    var dict = I18N[profile.lang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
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
    }, 1850);
  }

  function getSkin() {
    for (var i = 0; i < Art.SKINS.length; i++) {
      if (Art.SKINS[i].id === profile.skinId) return Art.SKINS[i];
    }
    return Art.SKINS[0];
  }

  function getTheme() {
    for (var i = 0; i < Art.THEMES.length; i++) {
      if (Art.THEMES[i].id === profile.themeId) return Art.THEMES[i];
    }
    return Art.THEMES[0];
  }

  function applyThemeBodyClass() {
    document.body.className = 'theme-' + profile.themeId;
  }

  function saveProfile() {
    if (SDK && SDK.saveData) {
      SDK.saveData(profile, SAVE_KEY);
    }
  }

  // ---------------------------------------------------------------- Board & Onet Pathfinding
  function createEmptyGrid(rows, cols) {
    var g = [];
    for (var r = 0; r <= rows + 1; r++) {
      var row = [];
      for (var c = 0; c <= cols + 1; c++) row.push(0);
      g.push(row);
    }
    return g;
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function isLineClear(r1, c1, r2, c2) {
    if (r1 === r2) {
      var minC = Math.min(c1, c2);
      var maxC = Math.max(c1, c2);
      for (var c = minC + 1; c < maxC; c++) {
        if (state.grid[r1][c] !== 0) return false;
      }
      return true;
    }
    if (c1 === c2) {
      var minR = Math.min(r1, r2);
      var maxR = Math.max(r1, r2);
      for (var r = minR + 1; r < maxR; r++) {
        if (state.grid[r][c1] !== 0) return false;
      }
      return true;
    }
    return false;
  }

  function simplifyPath(pts) {
    var out = [pts[0]];
    for (var i = 1; i < pts.length; i++) {
      var prev = out[out.length - 1];
      if (prev.r !== pts[i].r || prev.c !== pts[i].c) {
        out.push(pts[i]);
      }
    }
    return out;
  }

  function pathLength(pts) {
    var len = 0;
    for (var i = 1; i < pts.length; i++) {
      len += Math.abs(pts[i].r - pts[i - 1].r) + Math.abs(pts[i].c - pts[i - 1].c);
    }
    return len;
  }

  function findPath(r1, c1, r2, c2) {
    if (r1 === r2 && c1 === c2) return null;
    var v1 = state.grid[r1][c1];
    var v2 = state.grid[r2][c2];
    if (!v1 || v1 !== v2) return null;

    var R = state.rows + 1;
    var C = state.cols + 1;

    // 0 bends (straight line)
    if ((r1 === r2 || c1 === c2) && isLineClear(r1, c1, r2, c2)) {
      return [{ r: r1, c: c1 }, { r: r2, c: c2 }];
    }

    var best = null;
    var bestLen = 99999;

    // 1 bend (L-shape)
    if (state.grid[r1][c2] === 0 && isLineClear(r1, c1, r1, c2) && isLineClear(r1, c2, r2, c2)) {
      var p1 = simplifyPath([{ r: r1, c: c1 }, { r: r1, c: c2 }, { r: r2, c: c2 }]);
      var l1 = pathLength(p1);
      if (l1 < bestLen) { best = p1; bestLen = l1; }
    }
    if (state.grid[r2][c1] === 0 && isLineClear(r1, c1, r2, c1) && isLineClear(r2, c1, r2, c2)) {
      var p2 = simplifyPath([{ r: r1, c: c1 }, { r: r2, c: c1 }, { r: r2, c: c2 }]);
      var l2 = pathLength(p2);
      if (l2 < bestLen) { best = p2; bestLen = l2; }
    }
    if (best) return best;

    // 2 bends: scan horizontal bridge rows (0..rows+1)
    for (var r = 0; r <= R; r++) {
      if (r === r1 || r === r2) continue;
      if (state.grid[r][c1] === 0 && state.grid[r][c2] === 0 &&
          isLineClear(r1, c1, r, c1) && isLineClear(r, c1, r, c2) && isLineClear(r, c2, r2, c2)) {
        var ph = simplifyPath([{ r: r1, c: c1 }, { r: r, c: c1 }, { r: r, c: c2 }, { r: r2, c: c2 }]);
        var lh = pathLength(ph);
        if (lh < bestLen) { best = ph; bestLen = lh; }
      }
    }

    // 2 bends: scan vertical bridge cols (0..cols+1)
    for (var c = 0; c <= C; c++) {
      if (c === c1 || c === c2) continue;
      if (state.grid[r1][c] === 0 && state.grid[r2][c] === 0 &&
          isLineClear(r1, c1, r1, c) && isLineClear(r1, c, r2, c) && isLineClear(r2, c, r2, c2)) {
        var pv = simplifyPath([{ r: r1, c: c1 }, { r: r1, c: c }, { r: r2, c: c }, { r: r2, c: c2 }]);
        var lv = pathLength(pv);
        if (lv < bestLen) { best = pv; bestLen = lv; }
      }
    }

    return best;
  }

  function countRemainingTiles() {
    if (!state.grid || state.grid.length <= state.rows) return 0;
    var n = 0;
    for (var r = 1; r <= state.rows; r++) {
      for (var c = 1; c <= state.cols; c++) {
        if (state.grid[r][c] !== 0) n++;
      }
    }
    return n;
  }

  function findAnyValidPair() {
    var buckets = {};
    for (var r = 1; r <= state.rows; r++) {
      for (var c = 1; c <= state.cols; c++) {
        var v = state.grid[r][c];
        if (!v) continue;
        if (!buckets[v]) buckets[v] = [];
        buckets[v].push({ r: r, c: c });
      }
    }
    for (var k in buckets) {
      var list = buckets[k];
      for (var i = 0; i < list.length; i++) {
        for (var j = i + 1; j < list.length; j++) {
          var path = findPath(list[i].r, list[i].c, list[j].r, list[j].c);
          if (path) {
            return { a: list[i], b: list[j], path: path };
          }
        }
      }
    }
    return null;
  }

  function shuffleRemainingTiles(silent) {
    var coords = [];
    var vals = [];
    for (var r = 1; r <= state.rows; r++) {
      for (var c = 1; c <= state.cols; c++) {
        if (state.grid[r][c] !== 0) {
          coords.push({ r: r, c: c });
          vals.push(state.grid[r][c]);
        }
      }
    }
    if (vals.length < 2) return;

    for (var attempt = 0; attempt < 30; attempt++) {
      shuffleArray(vals);
      for (var i = 0; i < coords.length; i++) {
        state.grid[coords[i].r][coords[i].c] = vals[i];
      }
      if (findAnyValidPair()) break;
    }

    // Fallback: guarantee at least two adjacent matching tiles if rare layout locked
    if (!findAnyValidPair() && coords.length >= 2) {
      var firstVal = vals[0];
      var matchIdx = vals.indexOf(firstVal, 1);
      if (matchIdx > 0) {
        var tmp = vals[1];
        vals[1] = vals[matchIdx];
        vals[matchIdx] = tmp;
        for (var m = 0; m < coords.length; m++) {
          state.grid[coords[m].r][coords[m].c] = vals[m];
        }
      }
    }

    state.selected = null;
    state.hintPair = null;
    if (!silent) {
      Audio.playShuffle();
    }
  }

  // ---------------------------------------------------------------- Gravity Shifts
  function applyGravity() {
    var g = state.gravity;
    if (g === 'static') return;
    var R = state.rows;
    var C = state.cols;
    var r, c, colVals, rowVals, idx;

    if (g === 'down') {
      for (c = 1; c <= C; c++) {
        colVals = [];
        for (r = R; r >= 1; r--) if (state.grid[r][c]) colVals.push(state.grid[r][c]);
        for (r = R, idx = 0; r >= 1; r--, idx++) state.grid[r][c] = colVals[idx] || 0;
      }
    } else if (g === 'up') {
      for (c = 1; c <= C; c++) {
        colVals = [];
        for (r = 1; r <= R; r++) if (state.grid[r][c]) colVals.push(state.grid[r][c]);
        for (r = 1, idx = 0; r <= R; r++, idx++) state.grid[r][c] = colVals[idx] || 0;
      }
    } else if (g === 'left') {
      for (r = 1; r <= R; r++) {
        rowVals = [];
        for (c = 1; c <= C; c++) if (state.grid[r][c]) rowVals.push(state.grid[r][c]);
        for (c = 1, idx = 0; c <= C; c++, idx++) state.grid[r][c] = rowVals[idx] || 0;
      }
    } else if (g === 'right') {
      for (r = 1; r <= R; r++) {
        rowVals = [];
        for (c = C; c >= 1; c--) if (state.grid[r][c]) rowVals.push(state.grid[r][c]);
        for (c = C, idx = 0; c >= 1; c--, idx++) state.grid[r][c] = rowVals[idx] || 0;
      }
    } else if (g === 'split_v') {
      var midR = Math.floor(R / 2);
      for (c = 1; c <= C; c++) {
        var topVals = [];
        for (r = 1; r <= midR; r++) if (state.grid[r][c]) topVals.push(state.grid[r][c]);
        for (r = 1, idx = 0; r <= midR; r++, idx++) state.grid[r][c] = topVals[idx] || 0;
        var botVals = [];
        for (r = R; r > midR; r--) if (state.grid[r][c]) botVals.push(state.grid[r][c]);
        for (r = R, idx = 0; r > midR; r--, idx++) state.grid[r][c] = botVals[idx] || 0;
      }
    } else if (g === 'split_h') {
      var midC = Math.floor(C / 2);
      for (r = 1; r <= R; r++) {
        var leftVals = [];
        for (c = 1; c <= midC; c++) if (state.grid[r][c]) leftVals.push(state.grid[r][c]);
        for (c = 1, idx = 0; c <= midC; c++, idx++) state.grid[r][c] = leftVals[idx] || 0;
        var rightVals = [];
        for (c = C; c > midC; c--) if (state.grid[r][c]) rightVals.push(state.grid[r][c]);
        for (c = C, idx = 0; c > midC; c--, idx++) state.grid[r][c] = rightVals[idx] || 0;
      }
    } else if (g === 'pull_v') {
      var midRV = Math.floor(R / 2);
      for (c = 1; c <= C; c++) {
        var upHalf = [];
        for (r = midRV; r >= 1; r--) if (state.grid[r][c]) upHalf.push(state.grid[r][c]);
        for (r = midRV, idx = 0; r >= 1; r--, idx++) state.grid[r][c] = upHalf[idx] || 0;
        var dnHalf = [];
        for (r = midRV + 1; r <= R; r++) if (state.grid[r][c]) dnHalf.push(state.grid[r][c]);
        for (r = midRV + 1, idx = 0; r <= R; r++, idx++) state.grid[r][c] = dnHalf[idx] || 0;
      }
    } else if (g === 'pull_h') {
      var midCH = Math.floor(C / 2);
      for (r = 1; r <= R; r++) {
        var lHalf = [];
        for (c = midCH; c >= 1; c--) if (state.grid[r][c]) lHalf.push(state.grid[r][c]);
        for (c = midCH, idx = 0; c >= 1; c--, idx++) state.grid[r][c] = lHalf[idx] || 0;
        var rHalf = [];
        for (c = midCH + 1; c <= C; c++) if (state.grid[r][c]) rHalf.push(state.grid[r][c]);
        for (c = midCH + 1, idx = 0; c <= C; c++, idx++) state.grid[r][c] = rHalf[idx] || 0;
      }
    }
  }

  // ---------------------------------------------------------------- Level Setup
  function startBoard(cfg, resetScore) {
    state.rows = cfg.rows;
    state.cols = cfg.cols;
    state.typesCount = Math.min(Art.SUSHI_TYPES.length, cfg.types);
    state.gravity = cfg.gravity;
    state.grid = createEmptyGrid(state.rows, state.cols);

    var totalCells = state.rows * state.cols;
    var pairCount = Math.floor(totalCells / 2);
    var pool = [];
    for (var i = 0; i < pairCount; i++) {
      var val = (i % state.typesCount) + 1;
      pool.push(val, val);
    }
    shuffleArray(pool);

    var idx = 0;
    for (var r = 1; r <= state.rows; r++) {
      for (var c = 1; c <= state.cols; c++) {
        state.grid[r][c] = pool[idx++] || 0;
      }
    }

    if (!findAnyValidPair()) {
      shuffleRemainingTiles(true);
    }

    if (resetScore) {
      state.score = 0;
      state.levelStartScore = 0;
    } else {
      state.levelStartScore = state.score;
    }

    state.levelCoinsEarned = 0;
    state.coinsDoubledThisModal = false;
    state.maxTime = cfg.time;
    state.timeLeft = cfg.time;
    state.freezeTimer = 0;
    state.combo = 0;
    state.maxCombo = 1;
    state.comboTimer = 0;
    state.selected = null;
    state.hintPair = null;
    state.activePaths = [];
    state.shakeTiles = [];
    state.ended = false;
    state.chefMood = 'idle';
    state.chefMoodTimer = 0;

    hideAllModals();
    computeLayout();
    updateHud();
    if (SDK && SDK.gameplayStart) SDK.gameplayStart();
  }

  function startLevel(levelIdx, resetScore) {
    state.mode = 'levels';
    state.levelIndex = Math.max(0, levelIdx);
    var cfg = LEVELS[state.levelIndex % LEVELS.length];
    var cycle = Math.floor(state.levelIndex / LEVELS.length);
    var adjusted = {
      rows: cfg.rows,
      cols: cfg.cols,
      types: Math.min(Art.SUSHI_TYPES.length, cfg.types + cycle),
      time: Math.max(85, cfg.time - cycle * 8),
      gravity: cfg.gravity
    };
    startBoard(adjusted, resetScore);
  }

  function startEndless(fresh) {
    state.mode = 'endless';
    if (fresh) {
      state.wave = 1;
      state.score = 0;
    }
    var gravities = ['static', 'down', 'left', 'right', 'up', 'split_v', 'pull_h'];
    var g = gravities[(state.wave - 1) % gravities.length];
    var rows = state.wave <= 1 ? 6 : 8;
    var cols = state.wave <= 2 ? 8 : (state.wave >= 5 ? 10 : 8);
    var types = Math.min(Art.SUSHI_TYPES.length, 7 + state.wave);
    var time = fresh ? 105 : Math.min(140, state.timeLeft + 25);
    var prevTime = time;
    startBoard({ rows: rows, cols: cols, types: types, time: fresh ? 105 : 140, gravity: g }, fresh);
    if (!fresh) {
      state.timeLeft = prevTime;
      updateHud();
    }
  }

  // ---------------------------------------------------------------- Layout & Coordinates
  function computeLayout() {
    var shell = $('canvas-shell');
    var rect = shell ? shell.getBoundingClientRect() : { width: 540, height: 620 };
    var maxW = Math.max(300, Math.min(680, Math.floor(rect.width)));
    var maxH = Math.max(360, Math.min(680, Math.floor(rect.height)));

    var dpr = Math.min(2, global.devicePixelRatio || 1);
    canvas.width = Math.floor(maxW * dpr);
    canvas.height = Math.floor(maxH * dpr);
    canvas.style.width = maxW + 'px';
    canvas.style.height = maxH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    layout.w = maxW;
    layout.h = maxH;
    layout.headerH = maxH < 480 ? 74 : 92;

    var outerPad = 18;
    var availW = maxW - outerPad * 2;
    var availH = maxH - layout.headerH - outerPad * 2;

    // Reserve a clean border gutter for outer-edge paths
    var gutter = Math.max(12, Math.min(20, Math.floor(Math.min(availW, availH) * 0.04)));
    var cellW = Math.floor((availW - gutter * 2) / state.cols);
    var cellH = Math.floor((availH - gutter * 2) / state.rows);
    var cell = Math.max(26, Math.min(64, Math.min(cellW, cellH)));

    layout.cellW = cell;
    layout.cellH = cell;
    layout.boardW = cell * state.cols;
    layout.boardH = cell * state.rows;
    layout.boardX = Math.floor((maxW - layout.boardW) / 2);
    layout.boardY = Math.floor(layout.headerH + (maxH - layout.headerH - layout.boardH) / 2);
  }

  function cellCenter(r, c) {
    // Works for 0..rows+1 and 0..cols+1 (outer path wraps cleanly!)
    var cx, cy;
    if (c === 0) cx = layout.boardX - layout.cellW * 0.34;
    else if (c === state.cols + 1) cx = layout.boardX + layout.boardW + layout.cellW * 0.34;
    else cx = layout.boardX + (c - 0.5) * layout.cellW;

    if (r === 0) cy = layout.boardY - layout.cellH * 0.34;
    else if (r === state.rows + 1) cy = layout.boardY + layout.boardH + layout.cellH * 0.34;
    else cy = layout.boardY + (r - 0.5) * layout.cellH;

    return { x: cx, y: cy };
  }

  function screenToCell(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var c = Math.floor((x - layout.boardX) / layout.cellW) + 1;
    var r = Math.floor((y - layout.boardY) / layout.cellH) + 1;
    if (r >= 1 && r <= state.rows && c >= 1 && c <= state.cols) {
      return { r: r, c: c };
    }
    return null;
  }

  // ---------------------------------------------------------------- Gameplay Interaction
  function spawnBurst(x, y, color) {
    for (var i = 0; i < 12; i++) {
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.35;
      var spd = 55 + Math.random() * 115;
      state.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        color: color,
        r: 2.5 + Math.random() * 3.5,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({
      x: x, y: y,
      text: text,
      color: color || '#fff8e6',
      life: 0.9,
      maxLife: 0.9
    });
  }

  function handleTileTap(r, c) {
    if (state.ended || state.paused) return;
    if (state.grid[r][c] === 0) return;
    Audio.unlock();

    if (!state.selected) {
      state.selected = { r: r, c: c };
      Audio.playSelect();
      return;
    }

    if (state.selected.r === r && state.selected.c === c) {
      state.selected = null;
      Audio.playDeselect();
      return;
    }

    var a = state.selected;
    var path = findPath(a.r, a.c, r, c);
    if (path) {
      var typeId = state.grid[a.r][a.c] - 1;
      var info = Art.SUSHI_TYPES[typeId % Art.SUSHI_TYPES.length];

      state.grid[a.r][a.c] = 0;
      state.grid[r][c] = 0;
      state.selected = null;
      state.hintPair = null;

      // Combo & score
      state.combo = state.comboTimer > 0 ? Math.min(10, state.combo + 1) : 1;
      state.comboTimer = COMBO_WINDOW_SEC;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      var pts = 20 * state.combo;
      state.score += pts;
      var coinGain = state.combo >= 3 ? 2 : 1;
      state.levelCoinsEarned += coinGain;
      profile.coins += coinGain;

      // Bonus time on hot streak
      if (state.combo >= 3) {
        state.timeLeft = Math.min(state.maxTime, state.timeLeft + 1.5);
      }

      // Update high score
      if (state.mode === 'endless') {
        if (state.score > profile.endlessBest) profile.endlessBest = state.score;
      } else {
        if (state.score > profile.bestScore) profile.bestScore = state.score;
      }

      // Visual FX
      var screenPts = path.map(function (pt) { return cellCenter(pt.r, pt.c); });
      state.activePaths.push({ pts: screenPts, life: 0.34, maxLife: 0.34 });

      var pA = cellCenter(a.r, a.c);
      var pB = cellCenter(r, c);
      spawnBurst(pA.x, pA.y, info.swatch);
      spawnBurst(pB.x, pB.y, info.swatch);
      spawnPopup((pA.x + pB.x) / 2, (pA.y + pB.y) / 2 - 8, '+' + pts + (state.combo > 1 ? ' ×' + state.combo : ''), '#ffe885');

      state.chefMood = 'cheer';
      state.chefMoodTimer = 0.75;

      Audio.playMatch(state.combo);
      if (state.combo >= 4 && SDK && SDK.happyTime) SDK.happyTime('combo');

      // Apply gravity shift
      applyGravity();

      // Check win or deadlock
      var rem = countRemainingTiles();
      if (rem === 0) {
        onBoardCleared();
      } else if (!findAnyValidPair()) {
        shuffleRemainingTiles(false);
        showToast(t('autoShuffle'));
      }

      saveProfile();
      updateHud();
    } else {
      // Mismatch or blocked
      if (state.grid[a.r][a.c] === state.grid[r][c]) {
        state.shakeTiles.push({ r: a.r, c: a.c, timer: 0.28 });
        state.shakeTiles.push({ r: r, c: c, timer: 0.28 });
        state.selected = null;
        state.chefMood = 'oops';
        state.chefMoodTimer = 0.55;
        Audio.playInvalid();
      } else {
        // Switch selection cleanly
        state.selected = { r: r, c: c };
        Audio.playSelect();
      }
    }
  }

  function onBoardCleared() {
    Audio.playLevelClear();
    if (SDK && SDK.happyTime) SDK.happyTime('level_clear');

    if (state.mode === 'endless') {
      state.wave += 1;
      var waveBonus = 150 + state.wave * 25;
      state.score += waveBonus;
      if (state.score > profile.endlessBest) profile.endlessBest = state.score;
      profile.coins += 20;
      saveProfile();
      showToast(t('waveCleared'));
      setTimeout(function () {
        if (!state.ended && state.mode === 'endless') {
          startEndless(false);
        }
      }, 650);
      return;
    }

    state.ended = true;
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();

    var timeBonus = Math.floor(state.timeLeft * 10);
    state.score += timeBonus;
    if (state.score > profile.bestScore) profile.bestScore = state.score;
    var clearCoins = 25 + Math.floor(state.levelIndex * 2);
    state.levelCoinsEarned += clearCoins;
    profile.coins += clearCoins;
    if (state.levelIndex + 2 > profile.highestLevel) {
      profile.highestLevel = state.levelIndex + 2;
    }
    saveProfile();
    updateHud();

    $('cl-score').textContent = state.score;
    $('cl-time').textContent = '+' + timeBonus;
    $('cl-combo').textContent = '×' + state.maxCombo;
    $('cl-coins').textContent = '+' + state.levelCoinsEarned + ' 🪙';
    $('btn-cl-double').disabled = false;
    $('modal-clear').classList.remove('hidden');
  }

  function onTimeUp() {
    if (state.ended) return;
    state.ended = true;
    Audio.playGameOver();
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    saveProfile();

    $('go-score').textContent = state.score;
    $('go-best').textContent = state.mode === 'endless' ? profile.endlessBest : profile.bestScore;
    $('go-level').textContent = state.mode === 'endless' ? state.wave : (state.levelIndex + 1);
    $('go-coins').textContent = '+' + state.levelCoinsEarned + ' 🪙';
    $('btn-go-double').disabled = state.levelCoinsEarned <= 0;
    $('modal-gameover').classList.remove('hidden');
  }

  function hideAllModals() {
    $('modal-shop').classList.add('hidden');
    $('modal-clear').classList.add('hidden');
    $('modal-gameover').classList.add('hidden');
  }

  // ---------------------------------------------------------------- Rewarded Ad Boosters
  function runRewarded(placement, onSuccess) {
    if (!SDK || !SDK.showRewarded) {
      onSuccess();
      return;
    }
    SDK.showRewarded(placement).then(function (res) {
      if (res && res.rewarded) {
        onSuccess();
      } else {
        showToast(t('adSkipped'));
      }
    });
  }

  function triggerHint() {
    if (state.ended) return;
    Audio.unlock();
    runRewarded('hint_pair', function () {
      var found = findAnyValidPair();
      if (!found) {
        shuffleRemainingTiles(false);
        found = findAnyValidPair();
      }
      if (found) {
        state.hintPair = [found.a, found.b];
        Audio.playHint();
        showToast(t('hintShown'));
      }
    });
  }

  function triggerShuffle() {
    if (state.ended) return;
    Audio.unlock();
    runRewarded('shuffle_board', function () {
      shuffleRemainingTiles(false);
      showToast(t('shuffled'));
    });
  }

  function triggerFreeze() {
    if (state.ended) return;
    Audio.unlock();
    runRewarded('freeze_time', function () {
      state.timeLeft = Math.min(state.maxTime + 30, state.timeLeft + 30);
      state.freezeTimer = 30;
      Audio.playFreeze();
      showToast(t('frozen'));
      updateHud();
    });
  }

  function triggerReviveTime() {
    Audio.unlock();
    runRewarded('freeze_time', function () {
      state.ended = false;
      state.timeLeft = 30;
      state.freezeTimer = 10;
      hideAllModals();
      Audio.playFreeze();
      showToast(t('frozen'));
      if (SDK && SDK.gameplayStart) SDK.gameplayStart();
      updateHud();
    });
  }

  function triggerDoubleCoins(btnId, valId) {
    if (state.coinsDoubledThisModal || state.levelCoinsEarned <= 0) return;
    Audio.unlock();
    runRewarded('double_coins', function () {
      state.coinsDoubledThisModal = true;
      profile.coins += state.levelCoinsEarned;
      state.levelCoinsEarned *= 2;
      saveProfile();
      $(valId).textContent = '+' + state.levelCoinsEarned + ' 🪙';
      $(btnId).disabled = true;
      Audio.playLevelClear();
      showToast(t('doubled'));
      updateHud();
    });
  }

  function proceedWithInterstitial(placement, nextFn) {
    if (SDK && SDK.showInterstitial) {
      SDK.showInterstitial(placement, { minGapMs: INTERSTITIAL_COOLDOWN_MS }).then(nextFn);
    } else {
      nextFn();
    }
  }

  // ---------------------------------------------------------------- UI & Shop
  function buildSushiMenu() {
    var box = $('sushi-menu-list');
    if (!box) return;
    box.innerHTML = '';
    for (var i = 0; i < Art.SUSHI_TYPES.length; i++) {
      var s = Art.SUSHI_TYPES[i];
      var chip = document.createElement('div');
      chip.className = 'menu-chip';
      chip.innerHTML = '<span class="menu-swatch" style="background:' + s.swatch + '"></span><span>' + (profile.lang === 'zh' ? s.zh : s.en) + '</span>';
      box.appendChild(chip);
    }
  }

  function renderShop() {
    $('shop-coins').textContent = profile.coins;
    $('tab-skins').classList.toggle('active', state.shopTab === 'skins');
    $('tab-themes').classList.toggle('active', state.shopTab === 'themes');

    var grid = $('shop-grid');
    grid.innerHTML = '';
    var list = state.shopTab === 'skins' ? Art.SKINS : Art.THEMES;
    var owned = state.shopTab === 'skins' ? profile.ownedSkins : profile.ownedThemes;
    var activeId = state.shopTab === 'skins' ? profile.skinId : profile.themeId;

    for (var i = 0; i < list.length; i++) {
      (function (item) {
        var isOwned = owned.indexOf(item.id) >= 0;
        var isEquipped = activeId === item.id;
        var card = document.createElement('div');
        card.className = 'shop-item' + (isEquipped ? ' equipped' : '');
        var name = profile.lang === 'zh' ? item.zh : item.en;
        var bgCol = item.fur || item.boardBg || '#ffe6c8';

        var btnClass = 'shop-btn';
        var btnText = '🪙 ' + item.price;
        if (isEquipped) {
          btnClass += ' equipped-btn';
          btnText = t('equipped');
        } else if (isOwned) {
          btnClass += ' owned';
          btnText = t('equip');
        }

        card.innerHTML =
          '<div class="shop-item-top">' +
            '<span class="shop-swatch" style="background:' + bgCol + '">' + item.icon + '</span>' +
            '<span class="shop-item-name">' + name + '</span>' +
          '</div>' +
          '<button class="' + btnClass + '" type="button">' + btnText + '</button>';

        var btn = card.querySelector('button');
        btn.addEventListener('click', function () {
          if (isEquipped) return;
          if (isOwned) {
            if (state.shopTab === 'skins') profile.skinId = item.id;
            else { profile.themeId = item.id; applyThemeBodyClass(); }
            Audio.playSelect();
            saveProfile();
            renderShop();
          } else if (profile.coins >= item.price) {
            profile.coins -= item.price;
            owned.push(item.id);
            if (state.shopTab === 'skins') profile.skinId = item.id;
            else { profile.themeId = item.id; applyThemeBodyClass(); }
            Audio.playLevelClear();
            saveProfile();
            updateHud();
            renderShop();
          } else {
            Audio.playInvalid();
            showToast(t('notEnough'));
          }
        });
        grid.appendChild(card);
      })(list[i]);
    }
  }

  function applyI18n() {
    $('ui-title').textContent = t('title');
    $('ui-subtitle').textContent = t('subtitle');
    $('lbl-level').textContent = state.mode === 'endless' ? t('wave') : t('level');
    $('lbl-score').textContent = t('score');
    $('lbl-best').textContent = t('best');
    $('btn-lang').textContent = t('langBtn');
    $('btn-mode').textContent = (state.mode === 'endless' ? '🎯 ' + t('levels') : '♾️ ' + t('endless'));
    $('btn-mode').classList.toggle('active', state.mode === 'endless');
    $('m-lbl-mode').textContent = state.mode === 'endless' ? t('levels') : t('endless');
    $('m-btn-mode').classList.toggle('active', state.mode === 'endless');

    $('lbl-stage-card').textContent = state.mode === 'endless' ? t('endlessCard') : t('stageCard');
    $('lbl-pairs-left').textContent = t('pairsLeft');
    $('lbl-combo-best').textContent = t('comboBest');
    $('lbl-time').textContent = t('time');
    $('lbl-combo-bar').textContent = t('comboBar');
    $('lbl-boosters').textContent = t('boosters');
    $('lbl-hint').textContent = t('hint');
    $('lbl-shuffle').textContent = t('shuffle');
    $('lbl-freeze').textContent = t('freeze');
    $('sub-hint').textContent = t('watchAd');
    $('sub-shuffle').textContent = t('watchAd');
    $('sub-freeze').textContent = t('watchAd');
    $('m-lbl-hint').textContent = t('mHint');
    $('m-lbl-shuffle').textContent = t('mShuffle');
    $('m-lbl-freeze').textContent = t('mFreeze');

    $('lbl-menu-title').textContent = t('menuTitle');
    $('lbl-tips-title').textContent = t('tipsTitle');
    $('tip-1').textContent = t('tip1');
    $('tip-2').textContent = t('tip2');
    $('tip-3').textContent = t('tip3');
    $('lbl-controls').textContent = t('controls');

    $('lbl-shop-title').textContent = t('shopTitle');
    $('tab-skins').textContent = t('tabSkins');
    $('tab-themes').textContent = t('tabThemes');

    $('lbl-clear-title').textContent = t('clearTitle');
    $('lbl-clear-sub').textContent = t('clearSub');
    $('lbl-cl-score').textContent = t('clScore');
    $('lbl-cl-time').textContent = t('clTime');
    $('lbl-cl-combo').textContent = t('clCombo');
    $('lbl-cl-coins').textContent = t('clCoins');
    $('lbl-cl-double').textContent = t('clDouble');
    $('lbl-next-level').textContent = t('nextLevel');

    $('lbl-go-title').textContent = t('goTitle');
    $('lbl-go-sub').textContent = t('goSub');
    $('lbl-go-score').textContent = t('clScore');
    $('lbl-go-best').textContent = t('best');
    $('lbl-go-level').textContent = state.mode === 'endless' ? t('wave') : t('goLevel');
    $('lbl-go-coins').textContent = t('clCoins');
    $('lbl-revive-time').textContent = t('reviveTime');
    $('lbl-go-double').textContent = t('goDouble');
    $('lbl-play-again').textContent = t('playAgain');

    buildSushiMenu();
    updateHud();
  }

  function updateHud() {
    var pairsLeft = Math.floor(countRemainingTiles() / 2);
    var bestVal = state.mode === 'endless' ? profile.endlessBest : profile.bestScore;
    var gLabel = GRAVITY_LABELS[state.gravity] || GRAVITY_LABELS.static;
    var gText = profile.lang === 'zh' ? gLabel.zh : gLabel.en;

    $('val-level').textContent = state.mode === 'endless' ? state.wave : (state.levelIndex + 1);
    $('val-score').textContent = state.score;
    $('val-best').textContent = bestVal;
    $('val-coins').textContent = profile.coins;
    $('gravity-tag').textContent = gText;
    $('m-gravity-tag').textContent = gText;
    $('val-pairs-left').textContent = pairsLeft;
    $('m-pairs').textContent = pairsLeft;
    $('val-combo-best').textContent = '×' + state.maxCombo;

    var secStr = Math.ceil(Math.max(0, state.timeLeft)) + 's';
    $('val-time').textContent = (state.freezeTimer > 0 ? '❄️ ' : '') + secStr;
    $('m-time').textContent = secStr;

    var timePct = Math.max(0, Math.min(100, (state.timeLeft / state.maxTime) * 100));
    var timeBar = $('time-bar');
    timeBar.style.width = timePct + '%';
    timeBar.classList.toggle('frozen', state.freezeTimer > 0);
    timeBar.classList.toggle('low', state.freezeTimer <= 0 && timePct < 22);

    var comboPct = state.comboTimer > 0 ? Math.max(0, Math.min(100, (state.comboTimer / COMBO_WINDOW_SEC) * 100)) : 0;
    $('combo-bar').style.width = comboPct + '%';
    $('val-combo').textContent = '×' + Math.max(1, state.combo);

    var mCombo = $('m-combo-box');
    if (state.combo >= 2 && state.comboTimer > 0) {
      mCombo.classList.remove('hidden');
      $('m-combo-val').textContent = state.combo;
    } else {
      mCombo.classList.add('hidden');
    }

    $('btn-mute').textContent = profile.muted ? '🔇' : '🔊';
  }

  // ---------------------------------------------------------------- Render Loop
  function render() {
    var theme = getTheme();
    var skin = getSkin();
    var W = layout.w;
    var H = layout.h;

    ctx.clearRect(0, 0, W, H);

    // Background below counter
    ctx.fillStyle = theme.boardBg;
    ctx.fillRect(0, layout.headerH, W, H - layout.headerH);

    // Cat Chef & Conveyor Header
    Art.drawChefHeader(ctx, W, layout.headerH, state.timeSec, skin, theme, state.chefMood, state.comboTimer > 0 ? state.combo : 0);

    // Wooden board frame
    var framePad = 8;
    ctx.fillStyle = theme.boardBorder;
    Art.roundRect(ctx, layout.boardX - framePad, layout.boardY - framePad, layout.boardW + framePad * 2, layout.boardH + framePad * 2, 16);
    ctx.fill();

    ctx.fillStyle = theme.boardBg;
    Art.roundRect(ctx, layout.boardX - 3, layout.boardY - 3, layout.boardW + 6, layout.boardH + 6, 12);
    ctx.fill();

    // Freeze frost border glow
    if (state.freezeTimer > 0) {
      ctx.strokeStyle = 'rgba(110, 210, 255, ' + (0.55 + Math.sin(state.timeSec * 6) * 0.25) + ')';
      ctx.lineWidth = 4;
      Art.roundRect(ctx, layout.boardX - framePad, layout.boardY - framePad, layout.boardW + framePad * 2, layout.boardH + framePad * 2, 16);
      ctx.stroke();
    }

    // Empty grid slots
    for (var r = 1; r <= state.rows; r++) {
      for (var c = 1; c <= state.cols; c++) {
        var sx = layout.boardX + (c - 1) * layout.cellW;
        var sy = layout.boardY + (r - 1) * layout.cellH;
        ctx.fillStyle = theme.slotBg;
        Art.roundRect(ctx, sx + 3, sy + 3, layout.cellW - 6, layout.cellH - 6, 8);
        ctx.fill();
      }
    }

    // Tiles
    for (var r2 = 1; r2 <= state.rows; r2++) {
      for (var c2 = 1; c2 <= state.cols; c2++) {
        var v = state.grid[r2][c2];
        if (!v) continue;
        var tx = layout.boardX + (c2 - 1) * layout.cellW;
        var ty = layout.boardY + (r2 - 1) * layout.cellH;
        var isSel = state.selected && state.selected.r === r2 && state.selected.c === c2;
        var isHint = state.hintPair && (
          (state.hintPair[0].r === r2 && state.hintPair[0].c === c2) ||
          (state.hintPair[1].r === r2 && state.hintPair[1].c === c2)
        );
        var shakeOff = 0;
        for (var s = 0; s < state.shakeTiles.length; s++) {
          if (state.shakeTiles[s].r === r2 && state.shakeTiles[s].c === c2) {
            shakeOff = Math.sin(state.shakeTiles[s].timer * 50) * 5;
          }
        }
        var pulseScale = isSel ? 1.07 : (isHint ? 1 + Math.sin(state.timeSec * 8) * 0.05 : 1);
        Art.drawTile(ctx, v - 1, tx, ty, layout.cellW, layout.cellH, {
          selected: isSel,
          hinted: isHint,
          scale: pulseScale,
          shake: shakeOff
        });
      }
    }

    // Hint dashed path preview
    if (state.hintPair) {
      var hPath = findPath(state.hintPair[0].r, state.hintPair[0].c, state.hintPair[1].r, state.hintPair[1].c);
      if (hPath) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 180, 40, 0.85)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -state.timeSec * 32;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (var hi = 0; hi < hPath.length; hi++) {
          var hp = cellCenter(hPath[hi].r, hPath[hi].c);
          if (hi === 0) ctx.moveTo(hp.x, hp.y);
          else ctx.lineTo(hp.x, hp.y);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // Active glowing connection paths
    for (var pi = 0; pi < state.activePaths.length; pi++) {
      var ap = state.activePaths[pi];
      var alpha = Math.max(0, ap.life / ap.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Outer neon glow
      ctx.strokeStyle = theme.pathGlow;
      ctx.lineWidth = 10;
      ctx.beginPath();
      for (var k = 0; k < ap.pts.length; k++) {
        if (k === 0) ctx.moveTo(ap.pts[k].x, ap.pts[k].y);
        else ctx.lineTo(ap.pts[k].x, ap.pts[k].y);
      }
      ctx.stroke();

      // Bright core
      ctx.strokeStyle = theme.pathCore;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Corner sparkle beads
      ctx.fillStyle = '#ffffff';
      for (var b = 0; b < ap.pts.length; b++) {
        ctx.beginPath();
        ctx.arc(ap.pts[b].x, ap.pts[b].y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Particles
    for (var qi = 0; qi < state.particles.length; qi++) {
      var pt = state.particles[qi];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Score popups
    for (var ui = 0; ui < state.popups.length; ui++) {
      var pop = state.popups[ui];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = '900 17px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(62, 34, 16, 0.85)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function tick(ts) {
    if (!state.lastFrameTs) state.lastFrameTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - state.lastFrameTs) / 1000));
    state.lastFrameTs = ts;

    if (!state.paused) {
      state.timeSec += dt;

      if (!state.ended) {
        if (state.freezeTimer > 0) {
          state.freezeTimer = Math.max(0, state.freezeTimer - dt);
        } else {
          state.timeLeft -= dt;
          if (state.timeLeft <= 0) {
            state.timeLeft = 0;
            onTimeUp();
          }
        }

        if (state.comboTimer > 0) {
          state.comboTimer = Math.max(0, state.comboTimer - dt);
          if (state.comboTimer === 0) state.combo = 0;
        }
      }

      if (state.chefMoodTimer > 0) {
        state.chefMoodTimer -= dt;
        if (state.chefMoodTimer <= 0) state.chefMood = 'idle';
      }

      for (var i = state.activePaths.length - 1; i >= 0; i--) {
        state.activePaths[i].life -= dt;
        if (state.activePaths[i].life <= 0) state.activePaths.splice(i, 1);
      }

      for (var j = state.particles.length - 1; j >= 0; j--) {
        var p = state.particles[j];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        p.life -= dt;
        if (p.life <= 0) state.particles.splice(j, 1);
      }

      for (var k = state.popups.length - 1; k >= 0; k--) {
        var u = state.popups[k];
        u.y -= 36 * dt;
        u.life -= dt;
        if (u.life <= 0) state.popups.splice(k, 1);
      }

      for (var s = state.shakeTiles.length - 1; s >= 0; s--) {
        state.shakeTiles[s].timer -= dt;
        if (state.shakeTiles[s].timer <= 0) state.shakeTiles.splice(s, 1);
      }

      updateHud();
    }

    render();
    global.requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------- Event Wiring
  function bindEvents() {
    canvas.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      var cell = screenToCell(ev.clientX, ev.clientY);
      if (cell) handleTileTap(cell.r, cell.c);
    });

    $('btn-hint').addEventListener('click', triggerHint);
    $('m-btn-hint').addEventListener('click', triggerHint);
    $('btn-shuffle').addEventListener('click', triggerShuffle);
    $('m-btn-shuffle').addEventListener('click', triggerShuffle);
    $('btn-freeze').addEventListener('click', triggerFreeze);
    $('m-btn-freeze').addEventListener('click', triggerFreeze);

    function toggleMode() {
      Audio.unlock();
      if (state.mode === 'levels') startEndless(true);
      else startLevel(Math.max(0, profile.highestLevel - 1), true);
      applyI18n();
    }
    $('btn-mode').addEventListener('click', toggleMode);
    $('m-btn-mode').addEventListener('click', toggleMode);

    $('btn-lang').addEventListener('click', function () {
      profile.lang = profile.lang === 'en' ? 'zh' : 'en';
      saveProfile();
      applyI18n();
      if (!$('modal-shop').classList.contains('hidden')) renderShop();
    });

    $('btn-mute').addEventListener('click', function () {
      Audio.unlock();
      profile.muted = !profile.muted;
      Audio.setMuted(profile.muted);
      saveProfile();
      updateHud();
    });

    $('btn-restart').addEventListener('click', function () {
      Audio.unlock();
      proceedWithInterstitial('restart', function () {
        if (state.mode === 'endless') startEndless(true);
        else startLevel(state.levelIndex, false);
      });
    });

    $('btn-shop').addEventListener('click', function () {
      Audio.unlock();
      renderShop();
      $('modal-shop').classList.remove('hidden');
    });

    $('btn-shop-close').addEventListener('click', function () {
      $('modal-shop').classList.add('hidden');
    });

    $('tab-skins').addEventListener('click', function () {
      state.shopTab = 'skins';
      renderShop();
    });

    $('tab-themes').addEventListener('click', function () {
      state.shopTab = 'themes';
      renderShop();
    });

    $('btn-cl-double').addEventListener('click', function () {
      triggerDoubleCoins('btn-cl-double', 'cl-coins');
    });

    $('btn-next-level').addEventListener('click', function () {
      Audio.unlock();
      proceedWithInterstitial('level_complete', function () {
        startLevel(state.levelIndex + 1, false);
      });
    });

    $('btn-revive-time').addEventListener('click', triggerReviveTime);

    $('btn-go-double').addEventListener('click', function () {
      triggerDoubleCoins('btn-go-double', 'go-coins');
    });

    $('btn-play-again').addEventListener('click', function () {
      Audio.unlock();
      proceedWithInterstitial('retry', function () {
        if (state.mode === 'endless') startEndless(true);
        else startLevel(state.levelIndex, false);
      });
    });

    global.addEventListener('resize', computeLayout);
  }

  // Expose safe QA inspection helper
  global.__SUSHI_GAME__ = {
    getState: function () {
      return {
        mode: state.mode,
        level: state.levelIndex + 1,
        rows: state.rows,
        cols: state.cols,
        gravity: state.gravity,
        score: state.score,
        combo: state.combo,
        pairsLeft: Math.floor(countRemainingTiles() / 2),
        timeLeft: state.timeLeft,
        lang: profile.lang,
        coins: profile.coins,
        skinId: profile.skinId,
        themeId: profile.themeId
      };
    },
    getValidPairCoords: function () {
      var p = findAnyValidPair();
      if (!p) return null;
      var rect = canvas.getBoundingClientRect();
      var ca = cellCenter(p.a.r, p.a.c);
      var cb = cellCenter(p.b.r, p.b.c);
      return {
        a: { r: p.a.r, c: p.a.c, x: rect.left + ca.x, y: rect.top + ca.y },
        b: { r: p.b.r, c: p.b.c, x: rect.left + cb.x, y: rect.top + cb.y },
        bends: Math.max(0, p.path.length - 2)
      };
    }
  };

  // ---------------------------------------------------------------- Bootstrap
  function boot() {
    bindEvents();

    if (SDK) {
      SDK.onPause(function () {
        state.paused = true;
        Audio.setPaused(true);
      });
      SDK.onResume(function () {
        state.paused = false;
        state.lastFrameTs = 0;
        Audio.setPaused(false);
      });
      SDK.onHostMute(function (m) {
        Audio.setHostMuted(m);
      });
      SDK.gameLoadingStart();
    }

    var initPromise = SDK ? SDK.init({ saveKey: SAVE_KEY }) : Promise.resolve();
    initPromise.then(function () {
      return SDK ? SDK.loadData(SAVE_KEY) : null;
    }).then(function (saved) {
      if (saved && typeof saved === 'object') {
        for (var k in saved) {
          if (Object.prototype.hasOwnProperty.call(profile, k)) {
            profile[k] = saved[k];
          }
        }
      }
      Audio.setMuted(profile.muted);
      applyThemeBodyClass();
      startLevel(0, true);
      applyI18n();
      if (SDK) SDK.gameLoadingFinished();
      global.requestAnimationFrame(tick);
    });
  }

  boot();
})(window);
