/* HuohuoStudio — Ramen Cat Bolt: Bento Unpack (Core Puzzle Engine) */
(function (global) {
  'use strict';

  var TOTAL_LEVELS = 40;
  var INTERSTITIAL_COOLDOWN_MS = 75000;
  var SAVE_KEY = 'ramen_cat_bolt_v1';

  var I18N = {
    en: {
      title: 'Ramen Cat Bolt',
      subtitle: 'Bento Unpack',
      level: 'LEVEL',
      trays: 'TRAYS',
      dailyBtn: '📅 Daily',
      levelsBtn: '🍱 Levels',
      howTitle: 'BENTO GUIDE',
      howBody: 'Tap bright unlocked bolts to fill matching 3-slot trays above. Clear all bolts on a lid to slide it off!',
      levelLabel: function (n) { return 'Level ' + n; },
      dailyLabel: 'Daily Bento',
      boosters: 'CHEF BOOSTERS',
      undo: 'Undo Tap',
      extraDock: '+1 Dock Slot',
      magnet: 'Magnet Clear',
      watchAd: '🎬 Watch Ad',
      used: '✓ Active',
      restart: '🔄 Restart Level',
      mUndo: 'Undo',
      mExtra: '+1 Slot',
      mMagnet: 'Magnet',
      mRestart: 'Retry',
      winTitle: 'Bento Packed!',
      winDesc: 'Every lid unpacked and every tray served fresh.',
      winDescDaily: 'Daily Bento complete! Fresh recipe unlocked tomorrow.',
      reward: 'Reward',
      doubleCoins: '🎬 2× Coins',
      doubled: '✓ 2× Claimed!',
      nextLevel: 'Next Level ▶',
      backLevels: 'Play Levels ▶',
      failTitle: 'Waiting Dock Full!',
      failDesc: 'Open an extra slot or pack a tray with Magnet to keep cooking!',
      failDock: '🎬 +1 Dock Slot',
      failMagnet: '🎬 Magnet Clear',
      failRetry: '🔄 Retry Level',
      shopTitle: 'Bento Kitchen Shop',
      tabChefs: '🐱 Cat Chefs',
      tabThemes: '🪵 Counter Themes',
      equipped: 'Equipped',
      equip: 'Equip',
      blockedToast: 'Blocked by an upper bento lid!',
      noUndoToast: 'No move to undo yet.',
      dockAddedToast: '+1 Waiting Dock slot unlocked!',
      magnetToast: 'Magnet packed a full tray!',
      dailyDoneToast: 'Daily Bento bonus +120 coins!',
      notEnoughCoins: 'Need more coins!',
      queueMore: function (n) { return '+' + n + ' left'; },
      langBtn: '中文'
    },
    zh: {
      title: '喵喵便当解谜盒',
      subtitle: '趣味拆盖分类',
      level: '关卡',
      trays: '餐盒',
      dailyBtn: '📅 每日便当',
      levelsBtn: '🍱 闯关模式',
      howTitle: '拆盒指南',
      howBody: '点击未被挡住的亮色便当扣，装入上方同色三格餐盒。拆完盖子上所有便当扣，盖子就会滑走！',
      levelLabel: function (n) { return '第 ' + n + ' 关'; },
      dailyLabel: '每日精选便当',
      boosters: '猫厨道具',
      undo: '撤回一步',
      extraDock: '增加临时槽位',
      magnet: '磁铁秒打包',
      watchAd: '🎬 看广告免费用',
      used: '✓ 已生效',
      restart: '🔄 重开本关',
      mUndo: '撤回',
      mExtra: '加槽位',
      mMagnet: '磁铁',
      mRestart: '重开',
      winTitle: '便当出餐啦！',
      winDesc: '所有便当盖已拆解，热腾腾的料理全部打包完成。',
      winDescDaily: '今日限定便当已完成！明天再来挑战新配方。',
      reward: '通关奖励',
      doubleCoins: '🎬 看广告领双倍金币',
      doubled: '✓ 已领双倍！',
      nextLevel: '下一关 ▶',
      backLevels: '回到闯关 ▶',
      failTitle: '暂存区已满！',
      failDesc: '可以临时加 1 个槽位，或用磁铁直接打包一盒继续！',
      failDock: '🎬 加 1 个暂存槽',
      failMagnet: '🎬 磁铁打包一盒',
      failRetry: '🔄 重新挑战本关',
      shopTitle: '猫厨装扮商店',
      tabChefs: '🐱 猫厨皮肤',
      tabThemes: '🪵 柜台主题',
      equipped: '已装备',
      equip: '装备',
      blockedToast: '被上层便当盖挡住了！',
      noUndoToast: '还没有可以撤回的操作。',
      dockAddedToast: '本关已扩展至 6 个暂存槽！',
      magnetToast: '磁铁已自动打包一盒！',
      dailyDoneToast: '每日便当首通奖励 +120 金币！',
      notEnoughCoins: '金币还不够哦！',
      queueMore: function (n) { return '余 ' + n + ' 盒'; },
      langBtn: 'EN'
    }
  };

  function mulberry32(seed) {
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

  function hashStr(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // ---- Guaranteed-Solvable Bento Level Generator ----
  // Plates use normalized board coordinates [0.06..0.94] x [0.06..0.94]
  function pointInPlate(px, py, plate, margin) {
    var m = margin || 0.015;
    return px >= plate.x - m && px <= plate.x + plate.w + m &&
           py >= plate.y - m && py <= plate.y + plate.h + m;
  }

  function isBoltBlockedInList(bolt, plates) {
    var myPlate = null;
    for (var i = 0; i < plates.length; i++) {
      if (plates[i].id === bolt.plateId) { myPlate = plates[i]; break; }
    }
    if (!myPlate) return false;
    for (var j = 0; j < plates.length; j++) {
      var p = plates[j];
      if (!p.removed && p.layer > myPlate.layer) {
        if (pointInPlate(bolt.nx, bolt.ny, p, 0.012)) return true;
      }
    }
    return false;
  }

  function simulateSolvable(unscrewSeq, colorByBoltIdx, trayQueue) {
    var active = [];
    var qIdx = 0;
    function refill() {
      while (active.length < 2 && qIdx < trayQueue.length) {
        active.push({ colorId: trayQueue[qIdx++], filled: 0 });
      }
    }
    refill();
    var dock = [];
    var maxDock = 0;

    function flushDock() {
      var moved = true;
      while (moved) {
        moved = false;
        for (var i = 0; i < dock.length; i++) {
          var c = dock[i];
          var target = null;
          for (var t = 0; t < active.length; t++) {
            if (active[t].colorId === c && active[t].filled < 3) { target = active[t]; break; }
          }
          if (target) {
            dock.splice(i, 1);
            target.filled++;
            if (target.filled >= 3) {
              active.splice(active.indexOf(target), 1);
              refill();
            }
            moved = true;
            break;
          }
        }
      }
    }

    for (var step = 0; step < unscrewSeq.length; step++) {
      var bIdx = unscrewSeq[step];
      var c = colorByBoltIdx[bIdx];
      var placed = false;
      for (var t = 0; t < active.length; t++) {
        if (active[t].colorId === c && active[t].filled < 3) {
          active[t].filled++;
          if (active[t].filled >= 3) {
            active.splice(t, 1);
            refill();
          }
          placed = true;
          break;
        }
      }
      if (!placed) {
        dock.push(c);
        if (dock.length > maxDock) maxDock = dock.length;
        if (dock.length > 4) return false;
      }
      flushDock();
    }
    return dock.length === 0 && active.length === 0 && qIdx === trayQueue.length;
  }

  function generateLevel(levelNum, isDaily) {
    var seed = isDaily ? (hashStr('daily-' + todayKey()) ^ 0x5A3C91E7) : (levelNum * 7919 + 104729);
    var rng = mulberry32(seed);

    var numColors, numTrays, numLayers, numPlates;
    if (isDaily) {
      numColors = 5;
      numTrays = 9;
      numLayers = 3;
      numPlates = 8;
    } else {
      numColors = levelNum <= 3 ? 3 : (levelNum <= 8 ? 4 : (levelNum <= 16 ? 5 : 6));
      numTrays = Math.min(14, 4 + Math.floor((levelNum - 1) * 0.27));
      numLayers = levelNum <= 4 ? 2 : (levelNum <= 15 ? 3 : 4);
      numPlates = Math.min(12, Math.max(3, Math.round(numTrays * 0.85)));
    }
    var totalBolts = numTrays * 3;

    // Build layered translucent bento lid plates with clean overlapping bento layout
    var plates = [];
    for (var p = 0; p < numPlates; p++) {
      var layer = Math.floor((p / numPlates) * numLayers);
      var horizontal = (p + layer) % 2 === 0;
      var pw = horizontal ? (0.40 + rng() * 0.24) : (0.25 + rng() * 0.16);
      var ph = horizontal ? (0.24 + rng() * 0.14) : (0.42 + rng() * 0.22);
      var px = 0.08 + rng() * (0.84 - pw);
      var py = 0.08 + rng() * (0.84 - ph);
      // Center top plates slightly more so they naturally cover lower plates
      if (layer > 0) {
        px = px * 0.72 + (0.5 - pw * 0.5) * 0.28;
        py = py * 0.72 + (0.5 - ph * 0.5) * 0.28;
      }
      plates.push({
        id: p,
        layer: layer,
        x: px,
        y: py,
        w: pw,
        h: ph,
        removed: false,
        fade: 1,
        slideY: 0,
        tilt: 0
      });
    }
    // Sort plates by layer ascending so draw order is strictly bottom-to-top
    plates.sort(function (a, b) { return a.layer - b.layer || a.id - b.id; });
    for (var idx = 0; idx < plates.length; idx++) plates[idx].id = idx;

    // Distribute totalBolts across plates (min 2 bolts per plate where possible)
    var counts = new Array(plates.length).fill(0);
    var remaining = totalBolts;
    for (var i = 0; i < plates.length && remaining > 0; i++) {
      var give = Math.min(2, remaining);
      counts[i] += give;
      remaining -= give;
    }
    while (remaining > 0) {
      var pick = Math.floor(rng() * plates.length);
      if (counts[pick] < 5) {
        counts[pick]++;
        remaining--;
      }
    }

    // Place bolts nicely inside each plate with minimum spacing
    var bolts = [];
    var boltId = 0;
    for (var pi = 0; pi < plates.length; pi++) {
      var pl = plates[pi];
      var cnt = counts[pi];
      var padX = Math.min(0.065, pl.w * 0.22);
      var padY = Math.min(0.065, pl.h * 0.22);
      var slots = [];
      if (cnt === 1) {
        slots.push([0.5, 0.5]);
      } else if (cnt === 2) {
        if (pl.w >= pl.h) slots.push([0.22, 0.5], [0.78, 0.5]);
        else slots.push([0.5, 0.22], [0.5, 0.78]);
      } else if (cnt === 3) {
        if (pl.w >= pl.h) slots.push([0.18, 0.5], [0.5, 0.5], [0.82, 0.5]);
        else slots.push([0.5, 0.18], [0.5, 0.5], [0.5, 0.82]);
      } else if (cnt === 4) {
        slots.push([0.22, 0.24], [0.78, 0.24], [0.22, 0.76], [0.78, 0.76]);
      } else {
        slots.push([0.2, 0.22], [0.8, 0.22], [0.5, 0.5], [0.2, 0.78], [0.8, 0.78]);
      }

      for (var s = 0; s < cnt; s++) {
        var fx = slots[s][0];
        var fy = slots[s][1];
        var bx = pl.x + padX + fx * Math.max(0.01, pl.w - padX * 2);
        var by = pl.y + padY + fy * Math.max(0.01, pl.h - padY * 2);
        // Tiny nudge if too close to an existing bolt
        for (var tries = 0; tries < 8; tries++) {
          var clash = false;
          for (var eb = 0; eb < bolts.length; eb++) {
            var dx = bolts[eb].nx - bx;
            var dy = bolts[eb].ny - by;
            if (dx * dx + dy * dy < 0.0042) { clash = true; break; }
          }
          if (!clash) break;
          bx = Math.max(pl.x + 0.04, Math.min(pl.x + pl.w - 0.04, bx + (rng() - 0.5) * 0.07));
          by = Math.max(pl.y + 0.04, Math.min(pl.y + pl.h - 0.04, by + (rng() - 0.5) * 0.07));
        }
        bolts.push({
          id: boltId++,
          plateId: pl.id,
          nx: bx,
          ny: by,
          colorId: 0,
          removed: false,
          shakeT: 0
        });
      }
    }

    // Compute a valid top-to-bottom unscrewing sequence so every bolt is accessible when reached
    var simPlates = plates.map(function (p) { return { id: p.id, layer: p.layer, x: p.x, y: p.y, w: p.w, h: p.h, removed: false }; });
    var simRemoved = new Array(bolts.length).fill(false);
    var unscrewSeq = [];

    for (var step = 0; step < bolts.length; step++) {
      var avail = [];
      for (var bi = 0; bi < bolts.length; bi++) {
        if (!simRemoved[bi] && !isBoltBlockedInList(bolts[bi], simPlates)) {
          avail.push(bi);
        }
      }
      if (avail.length === 0) {
        // Fallback: pick highest-layer remaining bolt
        var bestIdx = -1;
        var bestLayer = -1;
        for (var bi2 = 0; bi2 < bolts.length; bi2++) {
          if (!simRemoved[bi2]) {
            var lay = simPlates[bolts[bi2].plateId].layer;
            if (lay > bestLayer) { bestLayer = lay; bestIdx = bi2; }
          }
        }
        avail.push(bestIdx);
      }
      // Prefer highest-layer bolts slightly so lids peel cleanly
      avail.sort(function (a, b) {
        return simPlates[bolts[b].plateId].layer - simPlates[bolts[a].plateId].layer;
      });
      var topChoices = Math.min(avail.length, 3);
      var chosen = avail[Math.floor(rng() * topChoices)];
      simRemoved[chosen] = true;
      unscrewSeq.push(chosen);

      // Check if chosen bolt's plate is now empty
      var pid = bolts[chosen].plateId;
      var leftOnPlate = false;
      for (var k = 0; k < bolts.length; k++) {
        if (!simRemoved[k] && bolts[k].plateId === pid) { leftOnPlate = true; break; }
      }
      if (!leftOnPlate) simPlates[pid].removed = true;
    }

    // Build tray colors (cycling through numColors with gentle randomization)
    var trayQueue = [];
    for (var t = 0; t < numTrays; t++) {
      trayQueue.push((t + Math.floor(rng() * numColors)) % numColors);
    }
    // Ensure at least the first two active trays have distinct colors when possible
    if (trayQueue.length >= 2 && trayQueue[0] === trayQueue[1]) {
      trayQueue[1] = (trayQueue[1] + 1) % numColors;
    }

    // Assign colors along unscrewSeq in triplets matching trayQueue, then apply bounded local swaps
    // and verify solvability with simulateSolvable!
    var colorByBoltIdx = new Array(bolts.length).fill(0);
    for (var ti = 0; ti < numTrays; ti++) {
      var col = trayQueue[ti];
      for (var m = 0; m < 3; m++) {
        colorByBoltIdx[unscrewSeq[ti * 3 + m]] = col;
      }
    }

    var swapBudget = isDaily ? 18 : Math.min(28, 3 + levelNum);
    var maxSpan = isDaily ? 5 : Math.min(6, 2 + Math.floor(levelNum / 8));
    for (var sw = 0; sw < swapBudget; sw++) {
      var i1 = Math.floor(rng() * unscrewSeq.length);
      var i2 = Math.min(unscrewSeq.length - 1, i1 + 1 + Math.floor(rng() * maxSpan));
      var b1 = unscrewSeq[i1];
      var b2 = unscrewSeq[i2];
      if (colorByBoltIdx[b1] === colorByBoltIdx[b2]) continue;
      var tmp = colorByBoltIdx[b1];
      colorByBoltIdx[b1] = colorByBoltIdx[b2];
      colorByBoltIdx[b2] = tmp;
      if (!simulateSolvable(unscrewSeq, colorByBoltIdx, trayQueue)) {
        // Revert swap if it breaks guaranteed dock-safe solvability
        colorByBoltIdx[b2] = colorByBoltIdx[b1];
        colorByBoltIdx[b1] = tmp;
      }
    }

    for (var fb = 0; fb < bolts.length; fb++) {
      bolts[fb].colorId = colorByBoltIdx[fb];
    }

    return {
      levelNum: levelNum,
      isDaily: !!isDaily,
      plates: plates,
      bolts: bolts,
      trayQueue: trayQueue,
      totalTrays: numTrays,
      rewardCoins: isDaily ? 120 : (25 + Math.min(55, levelNum * 2))
    };
  }

  // ---- Application State ----
  var profile = {
    coins: 60,
    maxLevel: 1,
    currentLevel: 1,
    lang: 'en',
    skin: 'calico',
    theme: 'hinoki',
    ownedSkins: ['calico'],
    ownedThemes: ['hinoki'],
    dailyDoneDate: ''
  };

  var state = {
    mode: 'levels', // 'levels' | 'daily'
    level: null,
    activeTrays: [],
    queueIdx: 0,
    shippedTrays: 0,
    dockCapacity: 5,
    dockBolts: [],
    extraDockUsed: false,
    history: [],
    flying: [],
    particles: [],
    popups: [],
    hoverBoltId: -1,
    chefMood: 'idle',
    chefMoodTimer: 0,
    status: 'playing', // 'playing' | 'win' | 'fail'
    doubleClaimed: false,
    lastReward: 0,
    shopTab: 'chefs',
    paused: false,
    timeSec: 0
  };

  var canvas, ctx;
  var layout = { w: 480, h: 700, board: { x: 24, y: 180, w: 432, h: 380 }, dock: { x: 24, y: 580, w: 432, h: 74 }, trays: [], chef: { x: 64, y: 66, s: 1 }, boltR: 18 };
  var toastTimer = null;

  function $(id) { return document.getElementById(id); }
  function t() { return I18N[profile.lang] || I18N.en; }

  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 1800);
  }

  function saveProfile() {
    if (global.HuohuoSDK) {
      global.HuohuoSDK.saveData(profile, SAVE_KEY);
    }
  }

  function loadProfile() {
    if (!global.HuohuoSDK) return Promise.resolve();
    return global.HuohuoSDK.loadData(SAVE_KEY).then(function (data) {
      if (data && typeof data === 'object') {
        if (typeof data.coins === 'number') profile.coins = data.coins;
        if (typeof data.maxLevel === 'number') profile.maxLevel = Math.max(1, Math.min(TOTAL_LEVELS, data.maxLevel));
        if (typeof data.currentLevel === 'number') profile.currentLevel = Math.max(1, Math.min(TOTAL_LEVELS, data.currentLevel));
        if (data.lang === 'zh' || data.lang === 'en') profile.lang = data.lang;
        if (typeof data.skin === 'string') profile.skin = data.skin;
        if (typeof data.theme === 'string') profile.theme = data.theme;
        if (Array.isArray(data.ownedSkins)) profile.ownedSkins = data.ownedSkins;
        if (Array.isArray(data.ownedThemes)) profile.ownedThemes = data.ownedThemes;
        if (typeof data.dailyDoneDate === 'string') profile.dailyDoneDate = data.dailyDoneDate;
      }
    }).catch(function () {});
  }

  function spawnParticles(x, y, color, count) {
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 55 + Math.random() * 140;
      state.particles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        r: 3 + Math.random() * 4.5,
        color: color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({ x: x, y: y, text: text, color: color || '#FFF8E6', life: 0.95, maxLife: 0.95 });
  }

  function setChefMood(mood, dur) {
    state.chefMood = mood;
    state.chefMoodTimer = dur || 1.2;
  }

  function computeLayout() {
    var shell = canvas.parentElement;
    var rect = shell.getBoundingClientRect();
    var w = Math.max(280, Math.floor(rect.width));
    var h = Math.max(400, Math.floor(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var pad = Math.max(12, Math.floor(w * 0.035));
    var topH = Math.max(92, Math.min(118, Math.floor(h * 0.175)));
    var dockH = Math.max(66, Math.min(82, Math.floor(h * 0.125)));

    // Chef sits on the left of the top zone; 2 Active Trays sit on the right
    var chefW = Math.min(92, Math.floor(w * 0.21));
    var chefScale = Math.max(0.72, Math.min(1.05, topH / 108));
    var trayAreaX = pad + chefW + 8;
    var trayAreaW = w - trayAreaX - pad;
    var trayGap = 10;
    var trayW = Math.floor((trayAreaW - trayGap) / 2);
    var trayH = Math.min(78, topH - 18);
    var trayY = Math.floor((topH - trayH) * 0.5) + 4;

    var boardTop = topH + 10;
    var boardBot = h - dockH - 18;
    var availH = Math.max(180, boardBot - boardTop);
    var availW = w - pad * 2;
    var boardSize = Math.min(availW, availH);
    var boardX = Math.floor((w - boardSize) * 0.5);
    var boardY = Math.floor(boardTop + (availH - boardSize) * 0.5);

    var dockW = Math.min(w - pad * 2, Math.max(boardSize, 310));
    var dockX = Math.floor((w - dockW) * 0.5);
    var dockY = h - dockH - 10;

    layout = {
      w: w,
      h: h,
      topH: topH,
      chef: { x: pad + chefW * 0.5, y: topH * 0.58, s: chefScale },
      trays: [
        { x: trayAreaX, y: trayY, w: trayW, h: trayH },
        { x: trayAreaX + trayW + trayGap, y: trayY, w: trayW, h: trayH }
      ],
      board: { x: boardX, y: boardY, w: boardSize, h: boardSize },
      dock: { x: dockX, y: dockY, w: dockW, h: dockH },
      boltR: Math.max(13, Math.min(20, boardSize * 0.045))
    };
  }

  function boltScreenPos(bolt) {
    return {
      x: layout.board.x + bolt.nx * layout.board.w,
      y: layout.board.y + bolt.ny * layout.board.h
    };
  }

  function traySlotPos(trayIdx, slotIdx) {
    var tr = layout.trays[trayIdx] || layout.trays[0];
    return {
      x: tr.x + tr.w * (0.21 + slotIdx * 0.29),
      y: tr.y + tr.h * 0.67
    };
  }

  function dockSlotPos(slotIdx) {
    var d = layout.dock;
    var pad = 10;
    var gap = 8;
    var slotW = (d.w - pad * 2 - gap * (state.dockCapacity - 1)) / state.dockCapacity;
    return {
      x: d.x + pad + slotW * 0.5 + slotIdx * (slotW + gap),
      y: d.y + d.h * 0.5
    };
  }

  function refillActiveTrays() {
    while (state.activeTrays.length < 2 && state.queueIdx < state.level.trayQueue.length) {
      state.activeTrays.push({
        colorId: state.level.trayQueue[state.queueIdx++],
        filled: 0,
        reserved: 0,
        slideOffset: 50
      });
    }
  }

  function startLevel(levelNum, isDaily) {
    state.mode = isDaily ? 'daily' : 'levels';
    state.level = generateLevel(levelNum, isDaily);
    state.activeTrays = [];
    state.queueIdx = 0;
    state.shippedTrays = 0;
    state.dockCapacity = 5;
    state.dockBolts = [];
    state.extraDockUsed = false;
    state.history = [];
    state.flying = [];
    state.particles = [];
    state.popups = [];
    state.status = 'playing';
    state.doubleClaimed = false;
    state.lastReward = 0;
    setChefMood('idle', 0);
    refillActiveTrays();

    $('modal-win').classList.add('hidden');
    $('modal-fail').classList.add('hidden');
    updateUI();
    if (global.HuohuoSDK) global.HuohuoSDK.gameplayStart();
  }

  function checkPlateRelease(plateId) {
    var pl = state.level.plates[plateId];
    if (!pl || pl.removed) return false;
    for (var i = 0; i < state.level.bolts.length; i++) {
      var b = state.level.bolts[i];
      if (!b.removed && b.plateId === plateId) return false;
    }
    pl.removed = true;
    pl.fade = 1;
    pl.slideY = 0;
    pl.tilt = (Math.random() - 0.5) * 0.14;
    if (global.BentoAudio) global.BentoAudio.playPlateFree();
    var cx = layout.board.x + (pl.x + pl.w * 0.5) * layout.board.w;
    var cy = layout.board.y + (pl.y + pl.h * 0.5) * layout.board.h;
    spawnParticles(cx, cy, '#FFE5A8', 14);
    return true;
  }

  function shipTrayIfFull(tray) {
    if (tray.filled < 3) return false;
    var idx = state.activeTrays.indexOf(tray);
    if (idx === -1) return false;
    var trRect = layout.trays[idx] || layout.trays[0];
    var col = global.BentoArt.BOLT_COLORS[tray.colorId % global.BentoArt.BOLT_COLORS.length].fill;
    spawnParticles(trRect.x + trRect.w * 0.5, trRect.y + trRect.h * 0.5, col, 22);
    spawnPopup(trRect.x + trRect.w * 0.5, trRect.y + 12, '+10 🪙', '#FFE680');
    profile.coins += 10;
    state.shippedTrays++;
    if (global.BentoAudio) global.BentoAudio.playTrayShip();
    setChefMood('cheer', 1.1);

    state.activeTrays.splice(idx, 1);
    refillActiveTrays();
    saveProfile();
    updateUI();
    return true;
  }

  function transferMatchingDockBolts() {
    var movedAny = false;
    for (var i = 0; i < state.dockBolts.length; i++) {
      var db = state.dockBolts[i];
      var matchIdx = -1;
      for (var ti = 0; ti < state.activeTrays.length; ti++) {
        var tr = state.activeTrays[ti];
        if (tr.colorId === db.colorId && (tr.filled + tr.reserved) < 3) {
          matchIdx = ti;
          break;
        }
      }
      if (matchIdx !== -1) {
        var targetTray = state.activeTrays[matchIdx];
        var fromPos = dockSlotPos(i);
        var slotIndex = targetTray.filled + targetTray.reserved;
        targetTray.reserved++;
        state.dockBolts.splice(i, 1);
        i--;
        movedAny = true;
        var toPos = traySlotPos(matchIdx, slotIndex);
        state.flying.push({
          colorId: db.colorId,
          sx: fromPos.x, sy: fromPos.y,
          tx: toPos.x, ty: toPos.y,
          t: 0, dur: 0.24,
          destType: 'tray',
          trayRef: targetTray
        });
      }
    }
    return movedAny;
  }

  function checkEndConditions() {
    if (state.status !== 'playing') return;
    if (state.flying.length > 0) return;

    // Win check
    if (state.shippedTrays >= state.level.totalTrays) {
      state.status = 'win';
      var reward = state.level.rewardCoins;
      if (state.mode === 'daily') {
        if (profile.dailyDoneDate === todayKey()) {
          reward = 30;
        } else {
          profile.dailyDoneDate = todayKey();
          showToast(t().dailyDoneToast);
        }
      } else if (state.level.levelNum >= profile.maxLevel && profile.maxLevel < TOTAL_LEVELS) {
        profile.maxLevel = state.level.levelNum + 1;
      }
      state.lastReward = reward;
      profile.coins += reward;
      saveProfile();
      setChefMood('cheer', 5);
      if (global.BentoAudio) global.BentoAudio.playWin();
      if (global.HuohuoSDK) {
        global.HuohuoSDK.happyTime('level_complete');
        global.HuohuoSDK.gameplayStop();
      }
      updateUI();
      openWinModal();
      return;
    }

    // Fail check: dock full and no active tray can accept any dock bolt
    if (state.dockBolts.length >= state.dockCapacity) {
      var canMove = transferMatchingDockBolts();
      if (!canMove && state.dockBolts.length >= state.dockCapacity) {
        state.status = 'fail';
        setChefMood('worried', 5);
        if (global.BentoAudio) global.BentoAudio.playFail();
        if (global.HuohuoSDK) global.HuohuoSDK.gameplayStop();
        openFailModal();
      }
    } else if (state.dockBolts.length >= state.dockCapacity - 1) {
      setChefMood('worried', 1.4);
    }
  }

  function handleBoltTap(bolt) {
    if (state.status !== 'playing') return;
    if (global.BentoAudio) global.BentoAudio.unlock();

    if (isBoltBlockedInList(bolt, state.level.plates)) {
      bolt.shakeT = 0.28;
      if (global.BentoAudio) global.BentoAudio.playBlocked();
      showToast(t().blockedToast);
      return;
    }

    // Find matching active tray with free capacity
    var trayIdx = -1;
    for (var ti = 0; ti < state.activeTrays.length; ti++) {
      var tr = state.activeTrays[ti];
      if (tr.colorId === bolt.colorId && (tr.filled + tr.reserved) < 3) {
        trayIdx = ti;
        break;
      }
    }

    if (trayIdx === -1 && (state.dockBolts.length + countFlyingToDock()) >= state.dockCapacity) {
      if (global.BentoAudio) global.BentoAudio.playBlocked();
      return;
    }

    // Snapshot for Undo
    state.history.push({
      boltId: bolt.id,
      plateId: bolt.plateId,
      plateWasRemoved: state.level.plates[bolt.plateId].removed,
      dest: trayIdx !== -1 ? 'tray' : 'dock',
      trayColorId: trayIdx !== -1 ? state.activeTrays[trayIdx].colorId : -1
    });
    if (state.history.length > 20) state.history.shift();

    bolt.removed = true;
    var fromPos = boltScreenPos(bolt);
    checkPlateRelease(bolt.plateId);

    if (trayIdx !== -1) {
      var targetTray = state.activeTrays[trayIdx];
      var slotIdx = targetTray.filled + targetTray.reserved;
      targetTray.reserved++;
      var toPos = traySlotPos(trayIdx, slotIdx);
      if (global.BentoAudio) global.BentoAudio.playPop();
      state.flying.push({
        colorId: bolt.colorId,
        sx: fromPos.x, sy: fromPos.y,
        tx: toPos.x, ty: toPos.y,
        t: 0, dur: 0.22,
        destType: 'tray',
        trayRef: targetTray
      });
    } else {
      var dSlot = state.dockBolts.length + countFlyingToDock();
      var toDock = dockSlotPos(Math.min(state.dockCapacity - 1, dSlot));
      if (global.BentoAudio) global.BentoAudio.playDock();
      state.flying.push({
        colorId: bolt.colorId,
        sx: fromPos.x, sy: fromPos.y,
        tx: toDock.x, ty: toDock.y,
        t: 0, dur: 0.24,
        destType: 'dock',
        boltId: bolt.id
      });
    }
    updateUI();
  }

  function countFlyingToDock() {
    var c = 0;
    for (var i = 0; i < state.flying.length; i++) if (state.flying[i].destType === 'dock') c++;
    return c;
  }

  // ---- Boosters (Opt-in Rewarded Ads) ----
  function useUndoBooster() {
    if (state.status !== 'playing' || state.flying.length > 0) return;
    if (state.history.length === 0) {
      showToast(t().noUndoToast);
      return;
    }
    requestRewarded('undo_tap', function () {
      var last = state.history.pop();
      if (!last) return;
      var bolt = state.level.bolts[last.boltId];
      if (!bolt || !bolt.removed) return;

      // Remove bolt from dock or active tray if still present
      var removedFromDest = false;
      if (last.dest === 'dock') {
        for (var i = state.dockBolts.length - 1; i >= 0; i--) {
          if (state.dockBolts[i].colorId === bolt.colorId) {
            state.dockBolts.splice(i, 1);
            removedFromDest = true;
            break;
          }
        }
      }
      if (!removedFromDest) {
        for (var ti = 0; ti < state.activeTrays.length; ti++) {
          if (state.activeTrays[ti].colorId === bolt.colorId && state.activeTrays[ti].filled > 0) {
            state.activeTrays[ti].filled--;
            removedFromDest = true;
            break;
          }
        }
      }
      if (!removedFromDest) {
        showToast(t().noUndoToast);
        return;
      }

      bolt.removed = false;
      var pl = state.level.plates[last.plateId];
      if (pl && pl.removed && !last.plateWasRemoved) {
        pl.removed = false;
        pl.fade = 1;
        pl.slideY = 0;
        pl.tilt = 0;
      }
      if (global.BentoAudio) global.BentoAudio.playPop();
      updateUI();
    });
  }

  function useExtraDockBooster(fromFailModal) {
    if (state.extraDockUsed) return;
    requestRewarded('extra_dock', function () {
      state.extraDockUsed = true;
      state.dockCapacity = 6;
      if (fromFailModal || state.status === 'fail') {
        state.status = 'playing';
        $('modal-fail').classList.add('hidden');
        if (global.HuohuoSDK) global.HuohuoSDK.gameplayStart();
      }
      setChefMood('cheer', 1.0);
      if (global.BentoAudio) global.BentoAudio.playCoin();
      showToast(t().dockAddedToast);
      updateUI();
    });
  }

  function useMagnetBooster(fromFailModal) {
    if (state.activeTrays.length === 0 || state.flying.length > 0) return;
    requestRewarded('magnet_clear', function () {
      if (fromFailModal || state.status === 'fail') {
        state.status = 'playing';
        $('modal-fail').classList.add('hidden');
        if (global.HuohuoSDK) global.HuohuoSDK.gameplayStart();
      }
      var targetTray = state.activeTrays[0];
      var need = 3 - targetTray.filled;
      var col = targetTray.colorId;

      // Pull matching bolts from dock first
      for (var i = state.dockBolts.length - 1; i >= 0 && need > 0; i--) {
        if (state.dockBolts[i].colorId === col) {
          state.dockBolts.splice(i, 1);
          targetTray.filled++;
          need--;
        }
      }
      // Pull remaining needed bolts from board (accessible first, then any matching color)
      var candidates = [];
      for (var b = 0; b < state.level.bolts.length; b++) {
        var bolt = state.level.bolts[b];
        if (!bolt.removed && bolt.colorId === col) {
          candidates.push({ bolt: bolt, blocked: isBoltBlockedInList(bolt, state.level.plates) ? 1 : 0 });
        }
      }
      candidates.sort(function (a, b) { return a.blocked - b.blocked; });
      for (var c = 0; c < candidates.length && need > 0; c++) {
        var cb = candidates[c].bolt;
        cb.removed = true;
        checkPlateRelease(cb.plateId);
        targetTray.filled++;
        need--;
      }

      if (targetTray.filled >= 3) {
        shipTrayIfFull(targetTray);
        transferMatchingDockBolts();
      }
      showToast(t().magnetToast);
      updateUI();
      checkEndConditions();
    });
  }

  function useDoubleCoinsBooster() {
    if (state.doubleClaimed || state.status !== 'win') return;
    requestRewarded('double_coins', function () {
      state.doubleClaimed = true;
      profile.coins += state.lastReward;
      saveProfile();
      if (global.BentoAudio) global.BentoAudio.playCoin();
      $('win-reward-val').textContent = '+' + (state.lastReward * 2) + ' 🪙';
      $('btn-double-coins').textContent = t().doubled;
      $('btn-double-coins').disabled = true;
      updateUI();
    });
  }

  function requestRewarded(placement, onGranted) {
    if (!global.HuohuoSDK) { onGranted(); return; }
    global.HuohuoSDK.showRewarded(placement).then(function (res) {
      if (res && res.rewarded) onGranted();
    });
  }

  function maybeShowInterstitial(placement, afterFn) {
    if (!global.HuohuoSDK) { afterFn(); return; }
    global.HuohuoSDK.showInterstitial(placement, { minGapMs: INTERSTITIAL_COOLDOWN_MS }).then(afterFn, afterFn);
  }

  // ---- Modals & Shop ----
  function openWinModal() {
    var tr = t();
    $('win-title').textContent = tr.winTitle;
    $('win-desc').textContent = state.mode === 'daily' ? tr.winDescDaily : tr.winDesc;
    $('win-reward-lbl').textContent = tr.reward;
    $('win-reward-val').textContent = '+' + state.lastReward + ' 🪙';
    $('btn-double-coins').textContent = tr.doubleCoins;
    $('btn-double-coins').disabled = false;
    $('btn-next-level').textContent = state.mode === 'daily' ? tr.backLevels : tr.nextLevel;
    $('modal-win').classList.remove('hidden');
  }

  function openFailModal() {
    var tr = t();
    $('fail-title').textContent = tr.failTitle;
    $('fail-desc').textContent = tr.failDesc;
    $('btn-fail-dock').textContent = tr.failDock;
    $('btn-fail-dock').disabled = state.extraDockUsed;
    $('btn-fail-magnet').textContent = tr.failMagnet;
    $('btn-fail-retry').textContent = tr.failRetry;
    $('modal-fail').classList.remove('hidden');
  }

  function openShop() {
    renderShop();
    $('modal-shop').classList.remove('hidden');
  }

  function renderShop() {
    var tr = t();
    $('shop-title').textContent = tr.shopTitle;
    $('shop-coins-val').textContent = String(profile.coins);
    $('tab-chefs').textContent = tr.tabChefs;
    $('tab-themes').textContent = tr.tabThemes;
    $('tab-chefs').classList.toggle('active', state.shopTab === 'chefs');
    $('tab-themes').classList.toggle('active', state.shopTab === 'themes');

    var grid = $('shop-grid');
    grid.innerHTML = '';
    var list = state.shopTab === 'chefs' ? global.BentoArt.CAT_SKINS : global.BentoArt.COUNTER_THEMES;
    var owned = state.shopTab === 'chefs' ? profile.ownedSkins : profile.ownedThemes;
    var current = state.shopTab === 'chefs' ? profile.skin : profile.theme;

    list.forEach(function (item) {
      var isOwned = owned.indexOf(item.id) !== -1;
      var isEquipped = current === item.id;
      var card = document.createElement('div');
      card.className = 'shop-item' + (isEquipped ? ' equipped' : '');

      var sw = document.createElement('div');
      sw.className = 'shop-swatch';
      sw.style.background = state.shopTab === 'chefs'
        ? 'linear-gradient(135deg, ' + item.fur + ', ' + item.scarf + ')'
        : 'linear-gradient(135deg, ' + item.bgTop + ', ' + item.counter + ')';
      sw.textContent = item.icon;

      var name = document.createElement('div');
      name.className = 'shop-item-name';
      name.textContent = profile.lang === 'zh' ? item.nameZh : item.nameEn;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shop-item-btn ' + (isEquipped ? 'equipped' : (isOwned ? '' : 'buy'));
      btn.textContent = isEquipped ? tr.equipped : (isOwned ? tr.equip : (item.price + ' 🪙'));

      btn.addEventListener('click', function () {
        if (isEquipped) return;
        if (isOwned) {
          if (state.shopTab === 'chefs') profile.skin = item.id;
          else profile.theme = item.id;
          saveProfile();
          if (global.BentoAudio) global.BentoAudio.playPop();
          renderShop();
        } else if (profile.coins >= item.price) {
          profile.coins -= item.price;
          owned.push(item.id);
          if (state.shopTab === 'chefs') profile.skin = item.id;
          else profile.theme = item.id;
          saveProfile();
          if (global.BentoAudio) global.BentoAudio.playCoin();
          updateUI();
          renderShop();
        } else {
          if (global.BentoAudio) global.BentoAudio.playBlocked();
          showToast(tr.notEnoughCoins);
        }
      });

      card.appendChild(sw);
      card.appendChild(name);
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function updateUI() {
    var tr = t();
    $('ui-title').textContent = tr.title;
    $('ui-subtitle').textContent = tr.subtitle;
    $('lbl-level').textContent = tr.level;
    $('lbl-trays').textContent = tr.trays;
    $('val-level').textContent = state.mode === 'daily' ? tr.dailyLabel : (state.level.levelNum + ' / ' + TOTAL_LEVELS);
    $('val-trays').textContent = state.shippedTrays + ' / ' + state.level.totalTrays;
    $('val-coins').textContent = String(profile.coins);

    $('btn-mode').textContent = state.mode === 'daily' ? tr.levelsBtn : tr.dailyBtn;
    $('btn-mode').classList.toggle('active-mode', state.mode === 'daily');
    $('btn-lang').textContent = tr.langBtn;
    $('btn-mute').textContent = (global.BentoAudio && global.BentoAudio.isUserMuted()) ? '🔇' : '🔊';

    $('lbl-how-title').textContent = tr.howTitle;
    $('lbl-how-body').textContent = tr.howBody;
    $('badge-daily-status').classList.toggle('hidden', state.mode !== 'daily');
    $('lbl-lvl-select').textContent = state.mode === 'daily' ? tr.dailyLabel : tr.levelLabel(state.level.levelNum);
    $('btn-prev-lvl').disabled = state.mode === 'daily' || state.level.levelNum <= 1;
    $('btn-next-lvl').disabled = state.mode === 'daily' || state.level.levelNum >= Math.min(TOTAL_LEVELS, profile.maxLevel);

    $('lbl-boosters').textContent = tr.boosters;
    $('lbl-undo').textContent = tr.undo;
    $('sub-undo').textContent = tr.watchAd;
    $('lbl-extra-dock').textContent = tr.extraDock;
    $('sub-extra-dock').textContent = state.extraDockUsed ? tr.used : tr.watchAd;
    $('lbl-magnet').textContent = tr.magnet;
    $('sub-magnet').textContent = tr.watchAd;
    $('btn-restart').textContent = tr.restart;

    $('btn-extra-dock').disabled = state.extraDockUsed;
    $('m-btn-extra-dock').disabled = state.extraDockUsed;
    $('m-lbl-undo').textContent = tr.mUndo;
    $('m-lbl-extra-dock').textContent = tr.mExtra;
    $('m-lbl-magnet').textContent = tr.mMagnet;
    $('m-lbl-restart').textContent = tr.mRestart;
  }

  // ---- Main Loop & Render ----
  function update(dt) {
    if (state.paused) return;
    state.timeSec += dt;

    if (state.chefMoodTimer > 0) {
      state.chefMoodTimer -= dt;
      if (state.chefMoodTimer <= 0 && state.status === 'playing') {
        state.chefMood = state.dockBolts.length >= state.dockCapacity - 1 ? 'worried' : 'idle';
      }
    }

    // Active tray slide-in easing
    for (var ti = 0; ti < state.activeTrays.length; ti++) {
      var tr = state.activeTrays[ti];
      if (tr.slideOffset > 0.2) tr.slideOffset *= Math.pow(0.001, dt);
      else tr.slideOffset = 0;
    }

    // Plate slide-away animation
    for (var pi = 0; pi < state.level.plates.length; pi++) {
      var pl = state.level.plates[pi];
      if (pl.removed && pl.fade > 0) {
        pl.slideY += 165 * dt;
        pl.fade = Math.max(0, pl.fade - 2.6 * dt);
      }
    }

    // Bolt shake decay
    for (var bi = 0; bi < state.level.bolts.length; bi++) {
      if (state.level.bolts[bi].shakeT > 0) {
        state.level.bolts[bi].shakeT = Math.max(0, state.level.bolts[bi].shakeT - dt);
      }
    }

    // Flying bolts
    for (var fi = state.flying.length - 1; fi >= 0; fi--) {
      var f = state.flying[fi];
      f.t += dt / f.dur;
      if (f.t >= 1) {
        state.flying.splice(fi, 1);
        if (f.destType === 'tray' && f.trayRef) {
          f.trayRef.reserved = Math.max(0, f.trayRef.reserved - 1);
          f.trayRef.filled++;
          if (f.trayRef.filled >= 3) {
            shipTrayIfFull(f.trayRef);
            transferMatchingDockBolts();
          }
        } else if (f.destType === 'dock') {
          state.dockBolts.push({ colorId: f.colorId, boltId: f.boltId });
          transferMatchingDockBolts();
        }
        updateUI();
        checkEndConditions();
      }
    }

    // Particles
    for (var k = state.particles.length - 1; k >= 0; k--) {
      var pt = state.particles[k];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(k, 1);
    }

    // Popups
    for (var u = state.popups.length - 1; u >= 0; u--) {
      var po = state.popups[u];
      po.y -= 36 * dt;
      po.life -= dt;
      if (po.life <= 0) state.popups.splice(u, 1);
    }
  }

  function render() {
    var art = global.BentoArt;
    var theme = art.getTheme(profile.theme);
    art.drawBackground(ctx, layout.w, layout.h, theme);

    // Top counter bar
    ctx.fillStyle = theme.counter;
    ctx.fillRect(0, 0, layout.w, layout.topH);
    ctx.fillStyle = theme.counterEdge;
    ctx.fillRect(0, layout.topH - 4, layout.w, 4);

    // Cat Chef
    art.drawCatChef(ctx, layout.chef.x, layout.chef.y, layout.chef.s, profile.skin, state.chefMood, state.timeSec);

    // Active 3-slot Ingredient Trays
    for (var ti = 0; ti < state.activeTrays.length; ti++) {
      var trRect = layout.trays[ti];
      if (trRect) art.drawTray(ctx, trRect.x, trRect.y, trRect.w, trRect.h, state.activeTrays[ti], theme);
    }

    // Remaining queue pill
    var leftInQueue = Math.max(0, state.level.trayQueue.length - state.queueIdx);
    if (leftInQueue > 0) {
      var qx = layout.trays[1].x + layout.trays[1].w - 58;
      var qy = layout.trays[1].y + layout.trays[1].h - 14;
      ctx.save();
      ctx.fillStyle = 'rgba(71, 48, 38, 0.85)';
      art.roundRect(ctx, qx, qy, 56, 18, 9);
      ctx.fill();
      ctx.fillStyle = '#FFF9EC';
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t().queueMore(leftInQueue), qx + 28, qy + 9);
      ctx.restore();
    }

    // Bento Box Frame
    var b = layout.board;
    ctx.save();
    ctx.fillStyle = 'rgba(54, 30, 16, 0.22)';
    art.roundRect(ctx, b.x - 6, b.y - 4, b.w + 12, b.h + 14, 24);
    ctx.fill();

    ctx.fillStyle = theme.boxOuter;
    art.roundRect(ctx, b.x - 8, b.y - 8, b.w + 16, b.h + 16, 24);
    ctx.fill();

    ctx.fillStyle = theme.boxInner;
    ctx.strokeStyle = theme.boxTrim;
    ctx.lineWidth = 3;
    art.roundRect(ctx, b.x, b.y, b.w, b.h, 18);
    ctx.fill();
    ctx.stroke();

    // Subtle bento compartment grid lines inside box
    ctx.strokeStyle = 'rgba(130, 86, 48, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x + b.w * 0.5, b.y + 12);
    ctx.lineTo(b.x + b.w * 0.5, b.y + b.h - 12);
    ctx.moveTo(b.x + 12, b.y + b.h * 0.5);
    ctx.lineTo(b.x + b.w - 12, b.y + b.h * 0.5);
    ctx.stroke();
    ctx.restore();

    // Draw Plates + their Bolts strictly layer by layer (bottom to top)
    for (var pi = 0; pi < state.level.plates.length; pi++) {
      var pl = state.level.plates[pi];
      if (!pl.removed || pl.fade > 0) {
        var px = b.x + pl.x * b.w;
        var py = b.y + pl.y * b.h;
        var pw = pl.w * b.w;
        var ph = pl.h * b.h;
        art.drawPlate(ctx, px, py, pw, ph, pl.layer, theme, pl.removed ? pl.fade : 1, pl.slideY, pl.tilt);
      }
      // Bolts belonging to this plate
      for (var bi = 0; bi < state.level.bolts.length; bi++) {
        var bolt = state.level.bolts[bi];
        if (bolt.removed || bolt.plateId !== pl.id) continue;
        var pos = boltScreenPos(bolt);
        var blocked = isBoltBlockedInList(bolt, state.level.plates);
        var shakeX = bolt.shakeT > 0 ? Math.sin(bolt.shakeT * 52) * 5 : 0;
        art.drawBolt(ctx, pos.x, pos.y, layout.boltR, bolt.colorId, {
          blocked: blocked,
          hover: bolt.id === state.hoverBoltId && !blocked,
          shakeX: shakeX
        });
      }
    }

    // Waiting Dock
    var d = layout.dock;
    art.drawDock(ctx, d.x, d.y, d.w, d.h, state.dockCapacity, state.dockBolts, theme, state.timeSec);

    // Flying Bolts (arc smoothly)
    for (var fi = 0; fi < state.flying.length; fi++) {
      var f = state.flying[fi];
      var u = Math.min(1, f.t);
      var ease = 1 - Math.pow(1 - u, 3);
      var fx = f.sx + (f.tx - f.sx) * ease;
      var fy = f.sy + (f.ty - f.sy) * ease - Math.sin(u * Math.PI) * 38;
      art.drawBolt(ctx, fx, fy, layout.boltR * (1 + Math.sin(u * Math.PI) * 0.14), f.colorId, { spin: u * Math.PI * 2 });
    }

    // Particles
    for (var k = 0; k < state.particles.length; k++) {
      var pt = state.particles[k];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating Popups
    for (var p = 0; p < state.popups.length; p++) {
      var po = state.popups[p];
      ctx.save();
      ctx.globalAlpha = Math.max(0, po.life / po.maxLife);
      ctx.font = '900 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#473026';
      ctx.strokeText(po.text, po.x, po.y);
      ctx.fillStyle = po.color;
      ctx.fillText(po.text, po.x, po.y);
      ctx.restore();
    }
  }

  function findBoltAt(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var x = clientX - rect.left;
    var y = clientY - rect.top;
    var hitR = layout.boltR * 1.38;
    var best = null;
    var bestLayer = -1;
    var bestDist = hitR * hitR;

    for (var i = 0; i < state.level.bolts.length; i++) {
      var b = state.level.bolts[i];
      if (b.removed) continue;
      var pos = boltScreenPos(b);
      var dx = pos.x - x;
      var dy = pos.y - y;
      var d2 = dx * dx + dy * dy;
      if (d2 <= hitR * hitR) {
        var lay = state.level.plates[b.plateId].layer;
        if (lay > bestLayer || (lay === bestLayer && d2 < bestDist)) {
          best = b;
          bestLayer = lay;
          bestDist = d2;
        }
      }
    }
    return best;
  }

  function bindEvents() {
    canvas.addEventListener('pointerdown', function (e) {
      var b = findBoltAt(e.clientX, e.clientY);
      if (b) handleBoltTap(b);
    });
    canvas.addEventListener('pointermove', function (e) {
      var b = findBoltAt(e.clientX, e.clientY);
      state.hoverBoltId = b ? b.id : -1;
    });
    canvas.addEventListener('pointerleave', function () {
      state.hoverBoltId = -1;
    });

    $('btn-lang').addEventListener('click', function () {
      profile.lang = profile.lang === 'en' ? 'zh' : 'en';
      saveProfile();
      updateUI();
      if (!$('modal-shop').classList.contains('hidden')) renderShop();
    });

    $('btn-mute').addEventListener('click', function () {
      if (!global.BentoAudio) return;
      global.BentoAudio.unlock();
      global.BentoAudio.setMuted(!global.BentoAudio.isUserMuted());
      updateUI();
    });

    $('btn-mode').addEventListener('click', function () {
      if (state.mode === 'daily') startLevel(profile.currentLevel, false);
      else startLevel(1, true);
    });

    $('btn-prev-lvl').addEventListener('click', function () {
      if (state.mode === 'levels' && state.level.levelNum > 1) {
        profile.currentLevel = state.level.levelNum - 1;
        saveProfile();
        startLevel(profile.currentLevel, false);
      }
    });

    $('btn-next-lvl').addEventListener('click', function () {
      if (state.mode === 'levels' && state.level.levelNum < Math.min(TOTAL_LEVELS, profile.maxLevel)) {
        profile.currentLevel = state.level.levelNum + 1;
        saveProfile();
        startLevel(profile.currentLevel, false);
      }
    });

    $('btn-undo').addEventListener('click', useUndoBooster);
    $('m-btn-undo').addEventListener('click', useUndoBooster);
    $('btn-extra-dock').addEventListener('click', function () { useExtraDockBooster(false); });
    $('m-btn-extra-dock').addEventListener('click', function () { useExtraDockBooster(false); });
    $('btn-magnet').addEventListener('click', function () { useMagnetBooster(false); });
    $('m-btn-magnet').addEventListener('click', function () { useMagnetBooster(false); });

    function doRestart() {
      maybeShowInterstitial('level_retry', function () {
        startLevel(state.level.levelNum, state.mode === 'daily');
      });
    }
    $('btn-restart').addEventListener('click', doRestart);
    $('m-btn-restart').addEventListener('click', doRestart);

    $('btn-double-coins').addEventListener('click', useDoubleCoinsBooster);
    $('btn-next-level').addEventListener('click', function () {
      maybeShowInterstitial('level_complete', function () {
        if (state.mode === 'daily') {
          startLevel(profile.currentLevel, false);
        } else {
          var next = state.level.levelNum < TOTAL_LEVELS ? state.level.levelNum + 1 : 1;
          profile.currentLevel = next;
          saveProfile();
          startLevel(next, false);
        }
      });
    });

    $('btn-fail-dock').addEventListener('click', function () { useExtraDockBooster(true); });
    $('btn-fail-magnet').addEventListener('click', function () { useMagnetBooster(true); });
    $('btn-fail-retry').addEventListener('click', doRestart);

    $('btn-shop').addEventListener('click', openShop);
    $('btn-shop-close').addEventListener('click', function () { $('modal-shop').classList.add('hidden'); });
    $('tab-chefs').addEventListener('click', function () { state.shopTab = 'chefs'; renderShop(); });
    $('tab-themes').addEventListener('click', function () { state.shopTab = 'themes'; renderShop(); });

    window.addEventListener('resize', computeLayout);
  }

  function boot() {
    canvas = $('game-canvas');
    ctx = canvas.getContext('2d');
    computeLayout();
    bindEvents();

    if (global.HuohuoSDK) {
      global.HuohuoSDK.gameLoadingStart();
      global.HuohuoSDK.onPause(function () {
        state.paused = true;
        if (global.BentoAudio) global.BentoAudio.setPaused(true);
      });
      global.HuohuoSDK.onResume(function () {
        state.paused = false;
        if (global.BentoAudio) global.BentoAudio.setPaused(false);
      });
      global.HuohuoSDK.onHostMute(function (muted) {
        if (global.BentoAudio) global.BentoAudio.setHostMuted(muted);
      });
      global.HuohuoSDK.init({ saveKey: SAVE_KEY }).then(function () {
        global.HuohuoSDK.loadingProgress(60);
        return loadProfile();
      }).then(function () {
        startLevel(profile.currentLevel, false);
        global.HuohuoSDK.loadingProgress(100);
        return global.HuohuoSDK.gameLoadingFinished();
      });
    } else {
      startLevel(1, false);
    }

    var lastTs = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (state.level) {
        update(dt);
        render();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Expose lightweight read-only state inspector for automated QA
  global.__bentoInspector = {
    getState: function () {
      if (!state.level) return null;
      var accessible = [];
      for (var i = 0; i < state.level.bolts.length; i++) {
        var b = state.level.bolts[i];
        if (!b.removed && !isBoltBlockedInList(b, state.level.plates)) {
          var pos = boltScreenPos(b);
          var rect = canvas.getBoundingClientRect();
          accessible.push({
            id: b.id,
            colorId: b.colorId,
            plateId: b.plateId,
            clientX: rect.left + pos.x,
            clientY: rect.top + pos.y
          });
        }
      }
      return {
        levelNum: state.level.levelNum,
        mode: state.mode,
        status: state.status,
        lang: profile.lang,
        coins: profile.coins,
        shippedTrays: state.shippedTrays,
        totalTrays: state.level.totalTrays,
        dockCount: state.dockBolts.length,
        dockCapacity: state.dockCapacity,
        platesRemoved: state.level.plates.filter(function (p) { return p.removed; }).length,
        totalPlates: state.level.plates.length,
        activeTrayColors: state.activeTrays.map(function (tr) { return tr.colorId; }),
        accessible: accessible
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
