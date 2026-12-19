/* Matcha Cat 2048: Tea Tray — Core Game Engine (HuohuoStudio, zero dependencies) */
(function (global) {
  'use strict';

  var Art = global.MatchaArt;
  var AudioFX = global.MatchaAudio;
  var SDK = global.HuohuoSDK;

  var TIERS = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];
  var ORDER_SEQUENCE = [
    { val: 16,   reward: 25 },
    { val: 32,   reward: 35 },
    { val: 64,   reward: 50 },
    { val: 128,  reward: 75 },
    { val: 256,  reward: 110 },
    { val: 512,  reward: 160 },
    { val: 1024, reward: 240 },
    { val: 2048, reward: 400 }
  ];

  var I18N = {
    en: {
      title: 'Matcha Cat 2048',
      subtitle: 'Tea Tray · HuohuoStudio',
      score: 'SCORE',
      best: 'BEST',
      mode4: '4×4 Classic',
      mode5: '5×5 Zen',
      shop: 'Shop',
      langToggle: '中文',
      orderTitle: 'Tea House Order',
      served: '{n} served',
      craftPrefix: 'Craft ',
      tierLabel: 'Tier {v}',
      rewardLabel: 'Reward: +{c} 🪙',
      mobOrder: 'Order: {v} (+{c}🪙)',
      controlsTitle: 'How to Play',
      controlsBody: 'Swipe, drag, or use Arrow / WASD keys to slide desserts. Merge matching treats to evolve toward the Golden Matcha Parfait (2048)!',
      boostersTitle: 'Tea Boosters',
      adTag: 'Reward',
      undo: 'Undo Move',
      subUndo: 'Step back 1 turn',
      swap: 'Swap Tiles',
      subSwap: 'Switch any 2 treats',
      clearLow: 'Clear 2s & 4s',
      subClearLow: 'Sweep small tiles',
      doubleCoins: '2× Coins (60s)',
      subDoubleCoins: 'Double all rewards',
      mobUndo: 'Undo',
      mobSwap: 'Swap',
      mobClear: 'Clear',
      mobDouble: '2× Coins',
      guideTitle: 'Dessert Menu',
      bestTile: 'Best: {v}',
      shopTitle: 'Tea House Shop',
      shopSub: 'Unlock Cat Tea Masters & Lacquered Tea Trays',
      tabSkins: 'Cat Tea Masters',
      tabThemes: 'Tea Trays',
      equip: 'Equip',
      equipped: 'Equipped',
      buy: '🪙 {c}',
      needCoins: 'Need {c} coins!',
      unlockedToast: 'Unlocked {name}!',
      swapPrompt: 'Tap two desserts to swap!',
      swapPickSecond: 'Now tap the second dessert!',
      swapDone: 'Swapped two desserts!',
      undoDone: 'Undid last move!',
      undoNone: 'No move to undo yet!',
      clearDone: 'Swept {n} small tiles!',
      clearNone: 'No 2 or 4 tiles on the tray!',
      doubleDone: '2× Coins active for 60s!',
      orderCleared: 'Order served! +{c} 🪙',
      comboText: 'COMBO ×{n}!',
      statusSwipe: 'Swipe to merge',
      moodCozy: 'Cozy',
      moodHappy: 'Purring',
      moodExcited: 'Combo!',
      moodWorried: 'Crowded!',
      moodVictory: 'Master!',
      speechIdle: 'Slide to brew sweet matcha treats!',
      speechMerge: 'Purr-fect merge! Keep whisking!',
      speechCombo: 'Meow-velous combo! Tea house is cheering!',
      speechOrder: 'Order served! Fresh coins earned!',
      speechWorried: 'Tray is getting full — try a booster!',
      speechVictory: 'Golden Matcha Parfait brewed! 2048!',
      trayFullTitle: 'Tray Full!',
      trayFullSub: 'Your Cat Tea Master brewed a wonderful session.',
      victoryTitle: '2048 Parfait Crafted!',
      victorySub: 'You brewed the legendary Golden Matcha Parfait!',
      resScore: 'Score',
      resBest: 'Best',
      resCoins: 'Session Coins',
      resDouble: '✨ Watch Ad: Double Session Coins',
      resDoubledDone: '✓ Session Coins Doubled!',
      resContinue: 'Keep Playing (Endless)',
      resUndo: '↩️ Watch Ad: Undo Last Move',
      resRestart: '↻ Play New Tray'
    },
    zh: {
      title: '喵喵抹茶 2048',
      subtitle: '抹茶茶盘 · 火火工作室',
      score: '得分',
      best: '最高',
      mode4: '4×4 经典',
      mode5: '5×5 禅意',
      shop: '商店',
      langToggle: 'EN',
      orderTitle: '茶屋订单',
      served: '已奉茶 {n} 单',
      craftPrefix: '制作',
      tierLabel: '等级 {v}',
      rewardLabel: '奖励：+{c} 🪙',
      mobOrder: '订单：{v} (+{c}🪙)',
      controlsTitle: '玩法说明',
      controlsBody: '滑动屏幕、鼠标拖拽或按方向键 / WASD 移动茶盘甜品，相同甜品合成升级，一路合成黄金抹茶芭菲（2048）！',
      boostersTitle: '茶屋道具',
      adTag: '激励',
      undo: '撤回一步',
      subUndo: '恢复上一回合',
      swap: '交换甜品',
      subSwap: '任选两块互换',
      clearLow: '清除 2 和 4',
      subClearLow: '扫除低阶甜品',
      doubleCoins: '双倍金币 (60秒)',
      subDoubleCoins: '所有金币翻倍',
      mobUndo: '撤回',
      mobSwap: '交换',
      mobClear: '清除',
      mobDouble: '双倍',
      guideTitle: '甜品图鉴',
      bestTile: '最高：{v}',
      shopTitle: '茶屋商店',
      shopSub: '解锁猫咪茶道师与精致漆器茶盘',
      tabSkins: '猫咪茶道师',
      tabThemes: '漆器茶盘',
      equip: '装备',
      equipped: '已装备',
      buy: '🪙 {c}',
      needCoins: '需要 {c} 金币！',
      unlockedToast: '已解锁 {name}！',
      swapPrompt: '请点击两块甜品进行交换！',
      swapPickSecond: '再点击第二块甜品！',
      swapDone: '已交换两块甜品！',
      undoDone: '已撤回上一步！',
      undoNone: '还没有可撤回的步骤！',
      clearDone: '已清除 {n} 个低阶甜品！',
      clearNone: '茶盘上没有 2 或 4 哦！',
      doubleDone: '双倍金币生效 60 秒！',
      orderCleared: '订单完成！+{c} 🪙',
      comboText: '连击 ×{n}！',
      statusSwipe: '滑动合成',
      moodCozy: '悠闲',
      moodHappy: '开心',
      moodExcited: '连击！',
      moodWorried: '快满啦',
      moodVictory: '茶圣！',
      speechIdle: '滑动茶盘，一起制作抹茶甜品喵！',
      speechMerge: '合成成功喵，香味飘出来啦！',
      speechCombo: '超级连击喵！茶屋客人都鼓掌啦！',
      speechOrder: '订单完成，赚到满满金币喵！',
      speechWorried: '茶盘快满啦，试试道具救援喵！',
      speechVictory: '传说中的黄金抹茶芭菲完成啦！2048！',
      trayFullTitle: '茶盘已满！',
      trayFullSub: '猫咪茶道师为您奉上了精彩的一局。',
      victoryTitle: '2048 黄金芭菲达成！',
      victorySub: '您成功制作了传说中的黄金抹茶芭菲！',
      resScore: '本局得分',
      resBest: '历史最高',
      resCoins: '本局金币',
      resDouble: '✨ 看广告：本局金币翻倍',
      resDoubledDone: '✓ 本局金币已翻倍！',
      resContinue: '继续无尽挑战',
      resUndo: '↩️ 看广告：撤回上一步',
      resRestart: '↻ 开启新茶盘'
    }
  };

  var state = {
    gridSize: 4,
    grid: [],
    tiles: [],
    nextTileId: 1,
    score: 0,
    sessionCoins: 0,
    moves: 0,
    comboStreak: 0,
    won2048: false,
    endless: false,
    gameOver: false,
    sessionDoubled: false,
    history: null,

    // Persistent profile
    coins: 60,
    best4: 0,
    best5: 0,
    maxTile: 2,
    ordersCompleted: 0,
    orderIndex: 0,
    unlockedSkins: ['matcha_calico'],
    unlockedThemes: ['hinoki'],
    activeSkin: 'matcha_calico',
    activeTheme: 'hinoki',
    lang: 'en',
    muted: false,

    // Runtime animations & interactions
    doubleCoinsUntil: 0,
    swapMode: false,
    swapFirst: null,
    shopTab: 'skins',
    catMood: 'idle',
    catMoodUntil: 0,
    catSpeechKey: 'speechIdle',
    particles: [],
    popups: [],
    layout: { trayX: 20, trayY: 100, traySize: 500, pad: 16, gap: 11, cellSize: 100 },
    toastTimer: null,
    paused: false
  };

  // DOM refs
  var $ = function (id) { return document.getElementById(id); };
  var gameCanvas = $('gameCanvas');
  var gameCtx = gameCanvas.getContext('2d');
  var catCanvas = $('catCanvas');
  var catCtx = catCanvas.getContext('2d');
  var orderIconCanvas = $('orderIconCanvas');
  var orderIconCtx = orderIconCanvas.getContext('2d');

  function t(key, vars) {
    var dict = I18N[state.lang] || I18N.en;
    var s = dict[key] || I18N.en[key] || key;
    if (vars) {
      for (var k in vars) {
        s = s.replace('{' + k + '}', String(vars[k]));
      }
    }
    return s;
  }

  function currentBest() {
    return state.gridSize === 5 ? state.best5 : state.best4;
  }

  function setCurrentBest(v) {
    if (state.gridSize === 5) state.best5 = Math.max(state.best5, v);
    else state.best4 = Math.max(state.best4, v);
  }

  function currentOrder() {
    return ORDER_SEQUENCE[state.orderIndex % ORDER_SEQUENCE.length];
  }

  function isDoubleActive() {
    return Date.now() < state.doubleCoinsUntil;
  }

  function showToast(msg) {
    var el = $('toastBanner');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      el.classList.add('hidden');
    }, 2100);
  }

  function setCatMood(mood, speechKey, durationMs) {
    state.catMood = mood;
    state.catSpeechKey = speechKey;
    state.catMoodUntil = Date.now() + (durationMs || 2200);
    $('catSpeech').textContent = t(speechKey);
    updateCatMeta();
  }

  function updateCatMeta() {
    var skin = Art.getSkin(state.activeSkin);
    $('catSkinName').textContent = state.lang === 'zh' ? skin.zh : skin.en;
    var moodKey = 'moodCozy';
    if (state.catMood === 'happy') moodKey = 'moodHappy';
    else if (state.catMood === 'excited') moodKey = 'moodExcited';
    else if (state.catMood === 'worried') moodKey = 'moodWorried';
    else if (state.catMood === 'victory') moodKey = 'moodVictory';
    $('catMoodTag').textContent = t(moodKey);
  }

  function saveProfile() {
    if (!SDK) return;
    SDK.saveData({
      coins: state.coins,
      best4: state.best4,
      best5: state.best5,
      maxTile: state.maxTile,
      ordersCompleted: state.ordersCompleted,
      orderIndex: state.orderIndex,
      unlockedSkins: state.unlockedSkins,
      unlockedThemes: state.unlockedThemes,
      activeSkin: state.activeSkin,
      activeTheme: state.activeTheme,
      lang: state.lang,
      muted: state.muted
    });
  }

  function loadProfile() {
    if (!SDK) return Promise.resolve();
    return SDK.loadData().then(function (data) {
      if (!data || typeof data !== 'object') return;
      if (typeof data.coins === 'number') state.coins = data.coins;
      if (typeof data.best4 === 'number') state.best4 = data.best4;
      if (typeof data.best5 === 'number') state.best5 = data.best5;
      if (typeof data.maxTile === 'number') state.maxTile = data.maxTile;
      if (typeof data.ordersCompleted === 'number') state.ordersCompleted = data.ordersCompleted;
      if (typeof data.orderIndex === 'number') state.orderIndex = data.orderIndex;
      if (Array.isArray(data.unlockedSkins) && data.unlockedSkins.length) state.unlockedSkins = data.unlockedSkins;
      if (Array.isArray(data.unlockedThemes) && data.unlockedThemes.length) state.unlockedThemes = data.unlockedThemes;
      if (typeof data.activeSkin === 'string') state.activeSkin = data.activeSkin;
      if (typeof data.activeTheme === 'string') state.activeTheme = data.activeTheme;
      if (data.lang === 'zh' || data.lang === 'en') state.lang = data.lang;
      if (typeof data.muted === 'boolean') {
        state.muted = data.muted;
        AudioFX.setMuted(state.muted);
      }
    }).catch(function () {});
  }

  // Grid helpers
  function emptyGrid(n) {
    var g = [];
    for (var r = 0; r < n; r++) {
      g.push(new Array(n).fill(null));
    }
    return g;
  }

  function snapshotBoard() {
    var cells = [];
    for (var r = 0; r < state.gridSize; r++) {
      var row = [];
      for (var c = 0; c < state.gridSize; c++) {
        row.push(state.grid[r][c] ? state.grid[r][c].value : 0);
      }
      cells.push(row);
    }
    return { cells: cells, score: state.score, moves: state.moves };
  }

  function restoreSnapshot(snap) {
    if (!snap) return;
    state.grid = emptyGrid(state.gridSize);
    state.tiles = [];
    for (var r = 0; r < state.gridSize; r++) {
      for (var c = 0; c < state.gridSize; c++) {
        var v = snap.cells[r][c];
        if (v > 0) {
          var tile = { id: state.nextTileId++, value: v, r: r, c: c, fromR: r, fromC: c, anim: 1, spawnAnim: 1, mergeAnim: 0 };
          state.grid[r][c] = tile;
          state.tiles.push(tile);
        }
      }
    }
    state.score = snap.score;
    state.moves = snap.moves;
    state.gameOver = false;
    state.history = null;
    $('resultModal').classList.add('hidden');
    updateHud();
  }

  function spawnRandomTile() {
    var empties = [];
    for (var r = 0; r < state.gridSize; r++) {
      for (var c = 0; c < state.gridSize; c++) {
        if (!state.grid[r][c]) empties.push([r, c]);
      }
    }
    if (!empties.length) return null;
    var pick = empties[Math.floor(Math.random() * empties.length)];
    var val = Math.random() < 0.88 ? 2 : 4;
    var tile = {
      id: state.nextTileId++,
      value: val,
      r: pick[0],
      c: pick[1],
      fromR: pick[0],
      fromC: pick[1],
      anim: 1,
      spawnAnim: 0,
      mergeAnim: 0
    };
    state.grid[pick[0]][pick[1]] = tile;
    state.tiles.push(tile);
    return tile;
  }

  function canMove() {
    var n = state.gridSize;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        var tile = state.grid[r][c];
        if (!tile) return true;
        if (r + 1 < n && state.grid[r + 1][c] && state.grid[r + 1][c].value === tile.value) return true;
        if (c + 1 < n && state.grid[r][c + 1] && state.grid[r][c + 1].value === tile.value) return true;
      }
    }
    return false;
  }

  function countEmpty() {
    var cnt = 0;
    for (var r = 0; r < state.gridSize; r++) {
      for (var c = 0; c < state.gridSize; c++) {
        if (!state.grid[r][c]) cnt++;
      }
    }
    return cnt;
  }

  function cellCenter(r, c) {
    var L = state.layout;
    var x = L.trayX + L.pad + L.gap + c * (L.cellSize + L.gap) + L.cellSize / 2;
    var y = L.trayY + L.pad + L.gap + r * (L.cellSize + L.gap) + L.cellSize / 2;
    return { x: x, y: y };
  }

  function addParticles(x, y, color, count) {
    for (var i = 0; i < (count || 10); i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 45 + Math.random() * 115;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        size: 3 + Math.random() * 4.5,
        color: color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.85
      });
    }
  }

  function addPopup(x, y, text, color) {
    state.popups.push({
      x: x,
      y: y,
      text: text,
      color: color || '#ffffff',
      life: 0.85,
      maxLife: 0.85
    });
  }

  function awardCoins(base, x, y) {
    var mult = isDoubleActive() ? 2 : 1;
    var amt = base * mult;
    state.coins += amt;
    state.sessionCoins += amt;
    if (x != null && y != null) {
      addPopup(x, y - 16, '+' + amt + ' 🪙', '#ffe57f');
    }
    return amt;
  }

  function checkOrder(mergedValues) {
    var ord = currentOrder();
    for (var i = 0; i < mergedValues.length; i++) {
      if (mergedValues[i] >= ord.val) {
        state.ordersCompleted++;
        state.orderIndex++;
        var earned = awardCoins(ord.reward, state.layout.trayX + state.layout.traySize / 2, state.layout.trayY + 40);
        AudioFX.playOrderComplete();
        if (SDK) SDK.happyTime('order_complete');
        setCatMood('excited', 'speechOrder', 2800);
        showToast(t('orderCleared', { c: earned }));
        renderOrderCard();
        saveProfile();
        return;
      }
    }
  }

  function move(dir) {
    if (state.gameOver || state.paused || state.swapMode) return false;
    AudioFX.unlock();

    var n = state.gridSize;
    var snap = snapshotBoard();
    var moved = false;
    var mergedThisTurn = [];
    var gainedScore = 0;

    // Reset animation origins
    for (var i = 0; i < state.tiles.length; i++) {
      state.tiles[i].fromR = state.tiles[i].r;
      state.tiles[i].fromC = state.tiles[i].c;
      state.tiles[i].anim = 0;
      state.tiles[i].mergeAnim = 0;
    }

    var newGrid = emptyGrid(n);
    var surviving = [];

    function processLine(coords) {
      var list = [];
      for (var k = 0; k < coords.length; k++) {
        var tile = state.grid[coords[k][0]][coords[k][1]];
        if (tile) list.push(tile);
      }
      var targetIdx = 0;
      for (var j = 0; j < list.length; j++) {
        var cur = list[j];
        var next = list[j + 1];
        var dest = coords[targetIdx];
        if (next && next.value === cur.value) {
          // Merge cur + next into new higher tier tile
          var newVal = cur.value * 2;
          var merged = {
            id: state.nextTileId++,
            value: newVal,
            r: dest[0],
            c: dest[1],
            fromR: cur.r,
            fromC: cur.c,
            anim: 0,
            spawnAnim: 1,
            mergeAnim: 0.01
          };
          newGrid[dest[0]][dest[1]] = merged;
          surviving.push(merged);
          mergedThisTurn.push({ r: dest[0], c: dest[1], val: newVal });
          gainedScore += newVal;
          moved = true;
          j++; // consume next
        } else {
          if (cur.r !== dest[0] || cur.c !== dest[1]) moved = true;
          cur.r = dest[0];
          cur.c = dest[1];
          newGrid[dest[0]][dest[1]] = cur;
          surviving.push(cur);
        }
        targetIdx++;
      }
    }

    for (var line = 0; line < n; line++) {
      var coords = [];
      for (var step = 0; step < n; step++) {
        if (dir === 'left') coords.push([line, step]);
        else if (dir === 'right') coords.push([line, n - 1 - step]);
        else if (dir === 'up') coords.push([step, line]);
        else if (dir === 'down') coords.push([n - 1 - step, line]);
      }
      processLine(coords);
    }

    if (!moved) return false;

    state.history = snap;
    state.grid = newGrid;
    state.tiles = surviving;
    state.moves++;
    state.score += gainedScore;
    setCurrentBest(state.score);

    if (mergedThisTurn.length > 0) {
      state.comboStreak++;
      var maxMerged = 0;
      var mergedVals = [];
      for (var m = 0; m < mergedThisTurn.length; m++) {
        var mv = mergedThisTurn[m];
        mergedVals.push(mv.val);
        if (mv.val > maxMerged) maxMerged = mv.val;
        if (mv.val > state.maxTile) state.maxTile = mv.val;
        var pt = cellCenter(mv.r, mv.c);
        var dInfo = Art.getDessert(mv.val);
        addParticles(pt.x, pt.y, dInfo.border, mv.val >= 64 ? 14 : 8);
        addPopup(pt.x, pt.y, '+' + mv.val, '#fffef2');
        if (mv.val >= 16) {
          var coinBase = mv.val >= 512 ? 12 : mv.val >= 128 ? 6 : mv.val >= 64 ? 4 : 2;
          awardCoins(coinBase, pt.x, pt.y);
        }
      }
      AudioFX.playMerge(maxMerged);

      if (mergedThisTurn.length >= 2 || state.comboStreak >= 3) {
        AudioFX.playCombo(state.comboStreak);
        setCatMood('excited', 'speechCombo', 2400);
        addPopup(state.layout.trayX + state.layout.traySize / 2, state.layout.trayY + 18, t('comboText', { n: Math.max(mergedThisTurn.length, state.comboStreak) }), '#ffe066');
      } else {
        setCatMood('happy', 'speechMerge', 1700);
      }

      checkOrder(mergedVals);

      if (maxMerged >= 2048 && !state.won2048) {
        state.won2048 = true;
        AudioFX.playVictory();
        if (SDK) SDK.happyTime('2048_victory');
        setCatMood('victory', 'speechVictory', 5000);
        showResultModal(true);
      }
    } else {
      state.comboStreak = 0;
      AudioFX.playSlide();
    }

    spawnRandomTile();

    if (countEmpty() <= 2 && canMove()) {
      setCatMood('worried', 'speechWorried', 2200);
    }

    updateHud();
    renderGuideList();
    saveProfile();

    if (!canMove()) {
      state.gameOver = true;
      AudioFX.playGameOver();
      setTimeout(function () {
        if (state.gameOver) showResultModal(false);
      }, 420);
    }

    return true;
  }

  function startNewGame(withInterstitial) {
    var shouldAd = withInterstitial && state.moves > 5 && SDK;
    var proceed = function () {
      state.grid = emptyGrid(state.gridSize);
      state.tiles = [];
      state.score = 0;
      state.sessionCoins = 0;
      state.moves = 0;
      state.comboStreak = 0;
      state.won2048 = false;
      state.endless = false;
      state.gameOver = false;
      state.sessionDoubled = false;
      state.history = null;
      state.swapMode = false;
      state.swapFirst = null;
      $('swapBanner').classList.add('hidden');
      $('resultModal').classList.add('hidden');
      spawnRandomTile();
      spawnRandomTile();
      setCatMood('idle', 'speechIdle', 2000);
      updateHud();
      renderOrderCard();
      renderGuideList();
      if (SDK) SDK.gameplayStart();
    };

    if (shouldAd) {
      SDK.showInterstitial('restart', { minGapMs: 75000 }).then(proceed);
    } else {
      proceed();
    }
  }

  // Boosters (Rewarded Ads)
  function runBooster(type) {
    AudioFX.unlock();
    if (type === 'undo_move' && !state.history) {
      showToast(t('undoNone'));
      return;
    }
    if (type === 'clear_low') {
      var hasLow = state.tiles.some(function (tl) { return tl.value <= 4; });
      if (!hasLow) {
        showToast(t('clearNone'));
        return;
      }
    }
    if (type === 'swap_tiles' && state.tiles.length < 2) {
      showToast(t('swapPrompt'));
      return;
    }

    var p = SDK ? SDK.showRewarded(type) : Promise.resolve({ rewarded: true });
    p.then(function (res) {
      if (!res || !res.rewarded) return;
      AudioFX.playBooster();
      if (type === 'undo_move') {
        restoreSnapshot(state.history);
        showToast(t('undoDone'));
      } else if (type === 'swap_tiles') {
        state.swapMode = true;
        state.swapFirst = null;
        $('swapBannerText').textContent = t('swapPrompt');
        $('swapBanner').classList.remove('hidden');
      } else if (type === 'clear_low') {
        var removed = 0;
        var kept = [];
        for (var i = 0; i < state.tiles.length; i++) {
          var tl = state.tiles[i];
          if (tl.value <= 4) {
            state.grid[tl.r][tl.c] = null;
            var pt = cellCenter(tl.r, tl.c);
            addParticles(pt.x, pt.y, '#9ad078', 10);
            removed++;
          } else {
            kept.push(tl);
          }
        }
        state.tiles = kept;
        if (state.tiles.length === 0) spawnRandomTile();
        state.gameOver = false;
        showToast(t('clearDone', { n: removed }));
      } else if (type === 'double_coins') {
        state.doubleCoinsUntil = Date.now() + 60000;
        showToast(t('doubleDone'));
        updateHud();
      }
      saveProfile();
    });
  }

  function handleSwapTap(clientX, clientY) {
    var rect = gameCanvas.getBoundingClientRect();
    var x = (clientX - rect.left) * (gameCanvas.width / rect.width);
    var y = (clientY - rect.top) * (gameCanvas.height / rect.height);
    var L = state.layout;
    var gx = x - (L.trayX + L.pad + L.gap);
    var gy = y - (L.trayY + L.pad + L.gap);
    var step = L.cellSize + L.gap;
    var c = Math.floor(gx / step);
    var r = Math.floor(gy / step);
    if (r < 0 || c < 0 || r >= state.gridSize || c >= state.gridSize) return;
    var tile = state.grid[r][c];
    if (!tile) return;

    if (!state.swapFirst) {
      state.swapFirst = tile;
      AudioFX.playClick();
      $('swapBannerText').textContent = t('swapPickSecond');
    } else if (state.swapFirst.id === tile.id) {
      state.swapFirst = null;
      $('swapBannerText').textContent = t('swapPrompt');
    } else {
      var a = state.swapFirst;
      var b = tile;
      var ar = a.r, ac = a.c;
      a.fromR = a.r; a.fromC = a.c;
      b.fromR = b.r; b.fromC = b.c;
      a.r = b.r; a.c = b.c;
      b.r = ar; b.c = ac;
      a.anim = 0; b.anim = 0;
      state.grid[a.r][a.c] = a;
      state.grid[b.r][b.c] = b;
      state.swapMode = false;
      state.swapFirst = null;
      $('swapBanner').classList.add('hidden');
      AudioFX.playBooster();
      showToast(t('swapDone'));
    }
  }

  function showResultModal(isVictory) {
    $('resultBadge').textContent = isVictory ? '🏆' : '🍵';
    $('resultTitle').textContent = t(isVictory ? 'victoryTitle' : 'trayFullTitle');
    $('resultSub').textContent = t(isVictory ? 'victorySub' : 'trayFullSub');
    $('resScore').textContent = String(state.score);
    $('resBest').textContent = String(currentBest());
    $('resCoins').textContent = '+' + state.sessionCoins;
    $('btnResContinue').classList.toggle('hidden', !isVictory);
    $('btnResUndo').classList.toggle('hidden', isVictory || !state.history);
    var dblBtn = $('btnResDouble');
    dblBtn.disabled = state.sessionDoubled || state.sessionCoins <= 0;
    dblBtn.textContent = state.sessionDoubled ? t('resDoubledDone') : t('resDouble');
    $('resultModal').classList.remove('hidden');
  }

  // UI Rendering
  function updateHud() {
    $('valScore').textContent = String(state.score);
    $('valBest').textContent = String(currentBest());
    $('valCoins').textContent = String(state.coins);
    $('shopCoins').textContent = String(state.coins);
    $('badgeDouble').classList.toggle('hidden', !isDoubleActive());
    $('btnSound').textContent = state.muted ? '🔇' : '🔊';
    var modeBtn = $('btnMode');
    modeBtn.textContent = state.gridSize === 5 ? t('mode5') : t('mode4');
    modeBtn.classList.toggle('zen-active', state.gridSize === 5);
  }

  function renderOrderCard() {
    var ord = currentOrder();
    var d = Art.getDessert(ord.val);
    var dName = state.lang === 'zh' ? d.zh : d.en;
    $('valOrdersDone').textContent = t('served', { n: state.ordersCompleted });
    $('orderDesc').textContent = t('craftPrefix') + dName;
    $('orderTier').textContent = t('tierLabel', { v: ord.val });
    $('orderReward').textContent = t('rewardLabel', { c: ord.reward });
    $('mobOrderText').textContent = t('mobOrder', { v: ord.val, c: ord.reward });

    orderIconCtx.clearRect(0, 0, 64, 64);
    Art.drawDessertTile(orderIconCtx, 4, 4, 56, ord.val);
  }

  function renderGuideList() {
    $('valMaxTier').textContent = t('bestTile', { v: state.maxTile });
    var list = $('guideList');
    list.innerHTML = '';
    for (var i = 0; i < TIERS.length; i++) {
      var v = TIERS[i];
      var d = Art.getDessert(v);
      var unlocked = state.maxTile >= v;
      var row = document.createElement('div');
      row.className = 'guide-row' + (unlocked ? ' unlocked' : '');
      var sw = document.createElement('span');
      sw.className = 'guide-swatch';
      sw.style.background = d.border;
      sw.textContent = unlocked ? '★' : '·';
      var nm = document.createElement('span');
      nm.className = 'guide-name';
      nm.textContent = state.lang === 'zh' ? d.zh : d.en;
      var vl = document.createElement('span');
      vl.className = 'guide-val';
      vl.textContent = String(v);
      row.appendChild(sw);
      row.appendChild(nm);
      row.appendChild(vl);
      list.appendChild(row);
    }
  }

  function renderShop() {
    $('shopCoins').textContent = String(state.coins);
    $('tabSkins').classList.toggle('active', state.shopTab === 'skins');
    $('tabThemes').classList.toggle('active', state.shopTab === 'themes');
    var grid = $('shopGrid');
    grid.innerHTML = '';

    var items = state.shopTab === 'skins' ? Art.SKINS : Art.THEMES;
    var unlockedList = state.shopTab === 'skins' ? state.unlockedSkins : state.unlockedThemes;
    var activeId = state.shopTab === 'skins' ? state.activeSkin : state.activeTheme;

    for (var i = 0; i < items.length; i++) {
      (function (item) {
        var isUnlocked = unlockedList.indexOf(item.id) !== -1;
        var isEquipped = activeId === item.id;

        var card = document.createElement('div');
        card.className = 'shop-item' + (isEquipped ? ' equipped' : '');

        var cv = document.createElement('canvas');
        cv.className = 'shop-preview';
        cv.width = 120;
        cv.height = 96;
        var pctx = cv.getContext('2d');
        if (state.shopTab === 'skins') {
          Art.drawCatMaster(pctx, 60, 52, 76, item.id, 'happy', 0.4);
        } else {
          Art.drawTeaTray(pctx, 18, 6, 84, 84, item.id, 3);
        }

        var title = document.createElement('div');
        title.className = 'shop-item-name';
        title.textContent = state.lang === 'zh' ? item.zh : item.en;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shop-action-btn' + (isEquipped ? ' equipped' : isUnlocked ? ' equip' : '');
        btn.textContent = isEquipped ? t('equipped') : isUnlocked ? t('equip') : t('buy', { c: item.cost });

        btn.addEventListener('click', function () {
          AudioFX.unlock();
          if (isEquipped) return;
          if (isUnlocked) {
            if (state.shopTab === 'skins') state.activeSkin = item.id;
            else state.activeTheme = item.id;
            AudioFX.playClick();
            updateCatMeta();
            saveProfile();
            renderShop();
          } else if (state.coins >= item.cost) {
            state.coins -= item.cost;
            unlockedList.push(item.id);
            if (state.shopTab === 'skins') state.activeSkin = item.id;
            else state.activeTheme = item.id;
            AudioFX.playUnlock();
            showToast(t('unlockedToast', { name: state.lang === 'zh' ? item.zh : item.en }));
            updateHud();
            updateCatMeta();
            saveProfile();
            renderShop();
          } else {
            showToast(t('needCoins', { c: item.cost }));
          }
        });

        card.appendChild(cv);
        card.appendChild(title);
        card.appendChild(btn);
        grid.appendChild(card);
      })(items[i]);
    }
  }

  function applyLanguage() {
    $('uiTitle').textContent = t('title');
    $('uiSubtitle').textContent = t('subtitle');
    $('lblScore').textContent = t('score');
    $('lblBest').textContent = t('best');
    $('lblShopBtn').textContent = t('shop');
    $('btnLang').textContent = t('langToggle');
    $('lblOrderTitle').textContent = t('orderTitle');
    $('lblControlsTitle').textContent = t('controlsTitle');
    $('lblControlsBody').textContent = t('controlsBody');
    $('lblBoostersTitle').textContent = t('boostersTitle');
    $('lblAdTag').textContent = t('adTag');
    $('lblUndo').textContent = t('undo');
    $('subUndo').textContent = t('subUndo');
    $('lblSwap').textContent = t('swap');
    $('subSwap').textContent = t('subSwap');
    $('lblClearLow').textContent = t('clearLow');
    $('subClearLow').textContent = t('subClearLow');
    $('lblDoubleCoins').textContent = t('doubleCoins');
    $('subDoubleCoins').textContent = t('subDoubleCoins');
    $('mobLblUndo').textContent = t('mobUndo');
    $('mobLblSwap').textContent = t('mobSwap');
    $('mobLblClear').textContent = t('mobClear');
    $('mobLblDouble').textContent = t('mobDouble');
    $('lblGuideTitle').textContent = t('guideTitle');
    $('shopModalTitle').textContent = t('shopTitle');
    $('shopModalSub').textContent = t('shopSub');
    $('tabSkins').textContent = t('tabSkins');
    $('tabThemes').textContent = t('tabThemes');
    $('lblResScore').textContent = t('resScore');
    $('lblResBest').textContent = t('resBest');
    $('lblResCoins').textContent = t('resCoins');
    $('btnResContinue').textContent = t('resContinue');
    $('btnResUndo').textContent = t('resUndo');
    $('btnResRestart').textContent = t('resRestart');
    $('mobStatusText').textContent = t('statusSwipe');
    $('catSpeech').textContent = t(state.catSpeechKey);
    updateHud();
    updateCatMeta();
    renderOrderCard();
    renderGuideList();
  }

  // Canvas Render Loop
  function resizeCanvas() {
    var wrap = $('boardWrap');
    var w = Math.max(280, Math.floor(wrap.clientWidth));
    var h = Math.max(320, Math.floor(wrap.clientHeight));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    gameCanvas.width = Math.floor(w * dpr);
    gameCanvas.height = Math.floor(h * dpr);
    gameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var catHeaderH = Math.min(82, Math.max(60, h * 0.14));
    var traySize = Math.min(w - 16, h - catHeaderH - 14);
    var trayX = (w - traySize) / 2;
    var trayY = catHeaderH + (h - catHeaderH - traySize) / 2;
    state.layout.w = w;
    state.layout.h = h;
    state.layout.trayX = trayX;
    state.layout.trayY = trayY;
    state.layout.traySize = traySize;
    state.layout.catY = trayY - catHeaderH * 0.42;
  }

  var lastTime = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    var tSec = now / 1000;

    if (state.catMood !== 'idle' && Date.now() > state.catMoodUntil) {
      state.catMood = 'idle';
      state.catSpeechKey = 'speechIdle';
      $('catSpeech').textContent = t('speechIdle');
      updateCatMeta();
    }

    // Update badge visibility for 2x coins timer
    if (state.doubleCoinsUntil > 0 && !isDoubleActive()) {
      state.doubleCoinsUntil = 0;
      updateHud();
    }

    // Draw main board canvas
    var L = state.layout;
    gameCtx.clearRect(0, 0, L.w, L.h);

    // Perched Cat Tea Master at top of tray
    Art.drawCatMaster(gameCtx, L.w / 2, L.catY, Math.min(84, L.traySize * 0.19), state.activeSkin, state.catMood, tSec);

    // Tea tray
    var metrics = Art.drawTeaTray(gameCtx, L.trayX, L.trayY, L.traySize, L.traySize, state.activeTheme, state.gridSize);
    L.pad = metrics.pad;
    L.gap = metrics.gap;
    L.cellSize = metrics.cellSize;

    // Tiles
    for (var i = 0; i < state.tiles.length; i++) {
      var tl = state.tiles[i];
      if (tl.anim < 1) tl.anim = Math.min(1, tl.anim + dt * 9.5);
      if (tl.spawnAnim < 1) tl.spawnAnim = Math.min(1, tl.spawnAnim + dt * 7.5);
      if (tl.mergeAnim > 0) {
        tl.mergeAnim += dt * 7.5;
        if (tl.mergeAnim >= 1) tl.mergeAnim = 0;
      }

      var ease = 1 - Math.pow(1 - tl.anim, 3);
      var dr = tl.fromR + (tl.r - tl.fromR) * ease;
      var dc = tl.fromC + (tl.c - tl.fromC) * ease;
      var tx = L.trayX + L.pad + L.gap + dc * (L.cellSize + L.gap);
      var ty = L.trayY + L.pad + L.gap + dr * (L.cellSize + L.gap);

      var sc = 1;
      if (tl.spawnAnim < 1) {
        sc = 0.25 + 0.80 * Math.sin(tl.spawnAnim * Math.PI * 0.62);
      } else if (tl.mergeAnim > 0) {
        sc = 1 + 0.18 * Math.sin(tl.mergeAnim * Math.PI);
      }

      var isSel = state.swapFirst && state.swapFirst.id === tl.id;
      Art.drawDessertTile(gameCtx, tx, ty, L.cellSize, tl.value, { scale: sc, selected: isSel });
    }

    // Particles
    for (var p = state.particles.length - 1; p >= 0; p--) {
      var pt = state.particles[p];
      pt.life -= dt;
      if (pt.life <= 0) { state.particles.splice(p, 1); continue; }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 220 * dt;
      gameCtx.save();
      gameCtx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      gameCtx.fillStyle = pt.color;
      gameCtx.beginPath();
      gameCtx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      gameCtx.fill();
      gameCtx.restore();
    }

    // Popups
    for (var u = state.popups.length - 1; u >= 0; u--) {
      var pop = state.popups[u];
      pop.life -= dt;
      if (pop.life <= 0) { state.popups.splice(u, 1); continue; }
      pop.y -= 36 * dt;
      gameCtx.save();
      gameCtx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      gameCtx.font = '900 18px "Nunito", "Segoe UI", system-ui, sans-serif';
      gameCtx.textAlign = 'center';
      gameCtx.strokeStyle = 'rgba(46, 30, 14, 0.72)';
      gameCtx.lineWidth = 4;
      gameCtx.strokeText(pop.text, pop.x, pop.y);
      gameCtx.fillStyle = pop.color;
      gameCtx.fillText(pop.text, pop.x, pop.y);
      gameCtx.restore();
    }

    // Left panel Cat Showcase canvas (when visible on desktop)
    if (catCanvas && catCanvas.offsetParent !== null) {
      catCtx.clearRect(0, 0, catCanvas.width, catCanvas.height);
      Art.drawCatMaster(catCtx, catCanvas.width / 2, catCanvas.height * 0.56, 112, state.activeSkin, state.catMood, tSec);
    }

    requestAnimationFrame(frame);
  }

  // Input Bindings
  function bindInputs() {
    window.addEventListener('keydown', function (e) {
      if (!$('shopModal').classList.contains('hidden') || !$('resultModal').classList.contains('hidden')) return;
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); move('left'); }
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); move('right'); }
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); move('up'); }
      else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); move('down'); }
    });

    var dragStart = null;
    gameCanvas.addEventListener('pointerdown', function (e) {
      AudioFX.unlock();
      if (state.swapMode) {
        handleSwapTap(e.clientX, e.clientY);
        return;
      }
      dragStart = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointerup', function (e) {
      if (!dragStart) return;
      var dx = e.clientX - dragStart.x;
      var dy = e.clientY - dragStart.y;
      dragStart = null;
      if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
    });

    $('btnMode').addEventListener('click', function () {
      AudioFX.unlock();
      AudioFX.playClick();
      state.gridSize = state.gridSize === 4 ? 5 : 4;
      startNewGame(false);
    });

    $('btnSound').addEventListener('click', function () {
      AudioFX.unlock();
      state.muted = !state.muted;
      AudioFX.setMuted(state.muted);
      updateHud();
      saveProfile();
    });

    $('btnLang').addEventListener('click', function () {
      AudioFX.unlock();
      AudioFX.playClick();
      state.lang = state.lang === 'en' ? 'zh' : 'en';
      applyLanguage();
      saveProfile();
    });

    $('btnRestart').addEventListener('click', function () {
      AudioFX.unlock();
      AudioFX.playClick();
      startNewGame(true);
    });

    $('btnShop').addEventListener('click', function () {
      AudioFX.unlock();
      AudioFX.playClick();
      renderShop();
      $('shopModal').classList.remove('hidden');
    });

    $('btnCloseShop').addEventListener('click', function () {
      AudioFX.playClick();
      $('shopModal').classList.add('hidden');
    });

    $('tabSkins').addEventListener('click', function () {
      state.shopTab = 'skins';
      AudioFX.playClick();
      renderShop();
    });

    $('tabThemes').addEventListener('click', function () {
      state.shopTab = 'themes';
      AudioFX.playClick();
      renderShop();
    });

    $('btnCancelSwap').addEventListener('click', function () {
      state.swapMode = false;
      state.swapFirst = null;
      $('swapBanner').classList.add('hidden');
    });

    // Desktop & Mobile booster buttons
    $('btnUndo').addEventListener('click', function () { runBooster('undo_move'); });
    $('btnSwap').addEventListener('click', function () { runBooster('swap_tiles'); });
    $('btnClearLow').addEventListener('click', function () { runBooster('clear_low'); });
    $('btnDoubleCoins').addEventListener('click', function () { runBooster('double_coins'); });
    $('mobUndo').addEventListener('click', function () { runBooster('undo_move'); });
    $('mobSwap').addEventListener('click', function () { runBooster('swap_tiles'); });
    $('mobClearLow').addEventListener('click', function () { runBooster('clear_low'); });
    $('mobDouble').addEventListener('click', function () { runBooster('double_coins'); });

    // Result Modal buttons
    $('btnResRestart').addEventListener('click', function () {
      AudioFX.playClick();
      startNewGame(true);
    });

    $('btnResContinue').addEventListener('click', function () {
      AudioFX.playClick();
      state.endless = true;
      $('resultModal').classList.add('hidden');
    });

    $('btnResUndo').addEventListener('click', function () {
      runBooster('undo_move');
    });

    $('btnResDouble').addEventListener('click', function () {
      if (state.sessionDoubled || state.sessionCoins <= 0) return;
      var p = SDK ? SDK.showRewarded('double_coins') : Promise.resolve({ rewarded: true });
      p.then(function (res) {
        if (!res || !res.rewarded) return;
        state.coins += state.sessionCoins;
        state.sessionCoins *= 2;
        state.sessionDoubled = true;
        AudioFX.playOrderComplete();
        $('resCoins').textContent = '+' + state.sessionCoins;
        $('btnResDouble').disabled = true;
        $('btnResDouble').textContent = t('resDoubledDone');
        updateHud();
        saveProfile();
      });
    });

    window.addEventListener('resize', resizeCanvas);
  }

  // Bootstrap
  function init() {
    bindInputs();
    resizeCanvas();

    var ready = Promise.resolve();
    if (SDK) {
      SDK.onPause(function () { state.paused = true; AudioFX.setPaused(true); });
      SDK.onResume(function () { state.paused = false; AudioFX.setPaused(false); });
      SDK.onHostMute(function (m) { AudioFX.setHostMuted(m); });
      ready = SDK.init({ saveKey: 'huohuo_matcha_cat_2048_v1' }).then(function () {
        SDK.gameLoadingStart();
        return loadProfile();
      }).then(function () {
        return SDK.gameLoadingFinished();
      });
    }

    ready.then(function () {
      applyLanguage();
      startNewGame(false);
      requestAnimationFrame(frame);
    });
  }

  // Expose minimal test/demo hooks
  global.MatchaGame = {
    move: move,
    getState: function () {
      return {
        gridSize: state.gridSize,
        score: state.score,
        coins: state.coins,
        moves: state.moves,
        maxTile: state.maxTile,
        lang: state.lang,
        tilesCount: state.tiles.length,
        activeSkin: state.activeSkin,
        activeTheme: state.activeTheme
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
