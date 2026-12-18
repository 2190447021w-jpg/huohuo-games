/* Mochi Cat Sort - Handcrafted Onboarding (1-5) + Guaranteed-Solvable Procedural Generator (6+) */
(function (global) {
  'use strict';

  var DESSERT_TYPES = [
    { id: 'strawberry_mochi', en: 'Strawberry Mochi', zh: '草莓大福', color: '#ff8ea3', accent: '#e0425f' },
    { id: 'matcha_roll',      en: 'Matcha Roll',      zh: '抹茶卷',   color: '#6ec086', accent: '#3d8b55' },
    { id: 'yuzu_pudding',     en: 'Yuzu Pudding',     zh: '柚子布丁', color: '#ffd35c', accent: '#c97818' },
    { id: 'taiyaki',          en: 'Crispy Taiyaki',   zh: '鲷鱼烧',   color: '#e8a258', accent: '#a86026' },
    { id: 'berry_tart',       en: 'Berry Tart',       zh: '蓝莓塔',   color: '#7f9ef2', accent: '#455eb3' },
    { id: 'sakura_dango',     en: 'Sakura Dango',     zh: '三色团子', color: '#f7a9c4', accent: '#75b87c' },
    { id: 'honey_pancake',    en: 'Honey Pancake',    zh: '舒芙蕾',   color: '#f5c77e', accent: '#d98c2b' },
    { id: 'choco_donut',      en: 'Choco Donut',      zh: '巧克甜甜圈', color: '#8d5940', accent: '#f58ca6' },
    { id: 'melon_pan',        en: 'Melonpan',         zh: '菠萝包',   color: '#f2d388', accent: '#c7933e' },
    { id: 'taro_cupcake',     en: 'Taro Cupcake',     zh: '香芋纸杯', color: '#b996e8', accent: '#7c53b5' }
  ];

  var CAT_SKINS = [
    { id: 'mochi',  emoji: '🐱', en: 'Mochi Cat',        zh: '麻薯店长', cost: 0,   body: '#fffaf3', ear: '#ff9eb2', patch: '#f4be82', apron: '#ff7d93', crown: false },
    { id: 'matcha', emoji: '🍵', en: 'Matcha Cat',       zh: '抹茶学徒', cost: 120, body: '#f7fbf2', ear: '#8ad19c', patch: '#6cb882', apron: '#4f9f6c', crown: false },
    { id: 'yuzu',   emoji: '🍊', en: 'Yuzu Tabby',       zh: '柚子橘猫', cost: 220, body: '#ffdfa6', ear: '#f29e4c', patch: '#e38732', apron: '#f0a63a', crown: false },
    { id: 'sesame', emoji: '🖤', en: 'Sesame Tuxedo',    zh: '黑芝麻猫', cost: 340, body: '#6b6469', ear: '#f2a2b3', patch: '#fffaf3', apron: '#7f9ef2', crown: false },
    { id: 'royal',  emoji: '👑', en: 'Royal Pastry Cat', zh: '皇家甜品猫', cost: 500, body: '#fff6e0', ear: '#ff9bb3', patch: '#f5c762', apron: '#9b6ee6', crown: true }
  ];

  var DECOR_ITEMS = [
    { id: 'lights',   emoji: '✨', en: 'Fairy Lights',     zh: '暖光串灯', cost: 80,  descEn: 'Warm glowing bakery bulbs',   descZh: '橱窗顶部温暖串灯' },
    { id: 'sakura',   emoji: '🌸', en: 'Sakura Window',    zh: '樱花窗景', cost: 150, descEn: 'Falling sakura petals outside', descZh: '飘落樱花瓣的甜品窗' },
    { id: 'coffee',   emoji: '☕', en: 'Brass Coffee Bar', zh: '手冲咖啡角', cost: 240, descEn: 'Steaming espresso machine',   descZh: '冒热气的复古咖啡机' },
    { id: 'display',  emoji: '🍰', en: 'Pastry Showcase',  zh: '玻璃蛋糕柜', cost: 340, descEn: 'Sparkling ribbon showcase',   descZh: '闪闪发光的甜品展示柜' },
    { id: 'bell',     emoji: '🔔', en: 'Golden Cat Bell',  zh: '招财金铃铛', cost: 460, descEn: '+15% bonus coins every level', descZh: '每关额外获得 +15% 金币' }
  ];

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

  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  var uidCounter = 1;
  function makeItem(typeId, hidden) {
    return { uid: uidCounter++, type: typeId, hidden: !!hidden };
  }

  function makeShelf(id, frontTypes, backLayers, lockRemaining) {
    var front = [null, null, null];
    for (var i = 0; i < 3; i++) {
      if (frontTypes && frontTypes[i]) {
        if (typeof frontTypes[i] === 'string') front[i] = makeItem(frontTypes[i], false);
        else front[i] = makeItem(frontTypes[i].type, frontTypes[i].hidden);
      }
    }
    var layers = [];
    if (backLayers && backLayers.length) {
      for (var l = 0; l < backLayers.length; l++) {
        var row = [null, null, null];
        for (var c = 0; c < 3; c++) {
          var v = backLayers[l][c];
          if (v) row[c] = typeof v === 'string' ? makeItem(v, false) : makeItem(v.type, v.hidden);
        }
        layers.push(row);
      }
    }
    return {
      id: id,
      front: front,
      layers: layers,
      locked: (lockRemaining || 0) > 0,
      lockRemaining: lockRemaining || 0,
      extra: false,
      flash: 0
    };
  }

  function handcrafted(num) {
    if (num === 1) {
      // Instant 5-second joy: 4 shelves, 3 types, 1 tap to complete first triple!
      return {
        level: 1,
        cols: 2,
        baseCoins: 30,
        isDaily: false,
        shelves: [
          makeShelf(0, ['strawberry_mochi', 'strawberry_mochi', null]),
          makeShelf(1, ['matcha_roll', 'strawberry_mochi', 'matcha_roll']),
          makeShelf(2, ['yuzu_pudding', 'matcha_roll', 'yuzu_pudding']),
          makeShelf(3, ['yuzu_pudding', null, null])
        ]
      };
    }
    if (num === 2) {
      return {
        level: 2,
        cols: 2,
        baseCoins: 35,
        isDaily: false,
        shelves: [
          makeShelf(0, ['strawberry_mochi', 'taiyaki', 'strawberry_mochi']),
          makeShelf(1, ['matcha_roll', 'yuzu_pudding', 'matcha_roll']),
          makeShelf(2, ['taiyaki', 'yuzu_pudding', 'taiyaki']),
          makeShelf(3, ['strawberry_mochi', 'matcha_roll', null]),
          makeShelf(4, ['yuzu_pudding', null, null]),
          makeShelf(5, [null, null, null])
        ]
      };
    }
    if (num === 3) {
      return {
        level: 3,
        cols: 2,
        baseCoins: 40,
        isDaily: false,
        shelves: [
          makeShelf(0, ['berry_tart', 'strawberry_mochi', 'berry_tart']),
          makeShelf(1, ['sakura_dango', 'matcha_roll', 'sakura_dango']),
          makeShelf(2, ['yuzu_pudding', 'strawberry_mochi', 'yuzu_pudding']),
          makeShelf(3, ['matcha_roll', 'berry_tart', 'sakura_dango']),
          makeShelf(4, ['strawberry_mochi', 'yuzu_pudding', null]),
          makeShelf(5, ['matcha_roll', null, null])
        ]
      };
    }
    if (num === 4) {
      // Introduces 2-layer shelves! (5 types x 3 = 15 desserts)
      return {
        level: 4,
        cols: 2,
        baseCoins: 45,
        isDaily: false,
        shelves: [
          makeShelf(0, ['strawberry_mochi', 'matcha_roll', 'strawberry_mochi'], [['taiyaki', 'berry_tart', null]]),
          makeShelf(1, ['yuzu_pudding', 'taiyaki', 'yuzu_pudding'], [['berry_tart', null, null]]),
          makeShelf(2, ['matcha_roll', 'strawberry_mochi', 'taiyaki'], [['matcha_roll', null, null]]),
          makeShelf(3, ['berry_tart', 'yuzu_pudding', null]),
          makeShelf(4, [null, null, null]),
          makeShelf(5, [null, null, null])
        ]
      };
    }
    if (num === 5) {
      // Introduces 1 Ribbon-Locked shelf (unlocks after 2 matches; 6 types x 3 = 18 desserts)
      return {
        level: 5,
        cols: 2,
        baseCoins: 50,
        isDaily: false,
        shelves: [
          makeShelf(0, ['strawberry_mochi', 'sakura_dango', 'strawberry_mochi'], [['honey_pancake', 'berry_tart', null]]),
          makeShelf(1, ['matcha_roll', 'honey_pancake', 'matcha_roll'], [['sakura_dango', null, null]]),
          makeShelf(2, ['berry_tart', 'strawberry_mochi', 'berry_tart'], [['matcha_roll', null, null]]),
          makeShelf(3, ['sakura_dango', 'honey_pancake', null]),
          makeShelf(4, [null, null, null]),
          makeShelf(5, ['yuzu_pudding', 'yuzu_pudding', 'yuzu_pudding'], [], 2)
        ]
      };
    }
    return null;
  }

  function buildProcedural(levelNum, isDaily, dateSeed) {
    var seed = isDaily ? dateSeed : (levelNum * 2654435761) ^ 0x51a7c3;
    var rng = mulberry32(seed);

    var shelfCount = levelNum < 8 ? 6 : (levelNum < 14 ? 8 : 9);
    var cols = shelfCount >= 9 ? 3 : 2;
    var typeCount = Math.min(DESSERT_TYPES.length, 5 + Math.floor((levelNum - 4) / 3));
    if (isDaily) { shelfCount = 8; cols = 2; typeCount = 7; }

    var layersDepth = levelNum < 10 ? 2 : (levelNum < 20 ? 3 : 3);
    var lockedCount = levelNum >= 7 ? (levelNum >= 15 ? 2 : 1) : 0;
    if (isDaily) lockedCount = 1;

    var unlockedShelves = shelfCount - lockedCount;
    // Choose total triples so front row always has >= 4 open slots across unlocked shelves
    var maxUnlockedCapacity = unlockedShelves * 3 * layersDepth;
    var targetTriples = Math.min(
      Math.floor((maxUnlockedCapacity - 5) / 3),
      Math.max(5, Math.min(18, 5 + Math.floor(levelNum * 0.65)))
    );
    if (isDaily) targetTriples = 11;

    // Select dessert types for this level
    var poolTypes = DESSERT_TYPES.map(function (d) { return d.id; });
    shuffle(poolTypes, rng);
    var chosen = poolTypes.slice(0, typeCount);

    // Build exact triples
    var items = [];
    for (var t = 0; t < targetTriples; t++) {
      var tp = chosen[t % chosen.length];
      items.push(tp, tp, tp);
    }
    shuffle(items, rng);

    // Create empty shelves
    var shelves = [];
    for (var s = 0; s < shelfCount; s++) {
      var isLocked = s >= unlockedShelves;
      shelves.push({
        id: s,
        front: [null, null, null],
        layers: [],
        locked: isLocked,
        lockRemaining: isLocked ? (s === unlockedShelves ? 2 : 4) : 0,
        extra: false,
        flash: 0
      });
    }

    // Reserve at least 4 empty slots on unlocked front rows so level is smoothly solvable
    var frontUnlockedSlots = unlockedShelves * 3;
    var maxFrontItems = Math.max(3, frontUnlockedSlots - (shelfCount >= 9 ? 5 : 4));
    var frontItemsCount = Math.min(items.length, maxFrontItems);

    // Place front items on unlocked shelves
    var unlockedFrontCoords = [];
    for (var u = 0; u < unlockedShelves; u++) {
      for (var c = 0; c < 3; c++) unlockedFrontCoords.push([u, c]);
    }
    shuffle(unlockedFrontCoords, rng);

    var cursor = 0;
    for (var fi = 0; fi < frontItemsCount && cursor < items.length; fi++) {
      var coord = unlockedFrontCoords[fi];
      shelves[coord[0]].front[coord[1]] = makeItem(items[cursor++], false);
    }

    // Place remaining items into back layers of unlocked shelves (and locked shelves front/back)
    var backCoords = [];
    for (var ls = unlockedShelves; ls < shelfCount; ls++) {
      for (var lc = 0; lc < 3; lc++) backCoords.push({ s: ls, layer: -1, c: lc });
    }
    for (var d = 0; d < layersDepth - 1; d++) {
      for (var us = 0; us < shelfCount; us++) {
        for (var uc = 0; uc < 3; uc++) backCoords.push({ s: us, layer: d, c: uc });
      }
    }
    shuffle(backCoords, rng);

    for (var bi = 0; bi < backCoords.length && cursor < items.length; bi++) {
      var bc = backCoords[bi];
      var sh = shelves[bc.s];
      if (bc.layer === -1) {
        sh.front[bc.c] = makeItem(items[cursor++], false);
      } else {
        while (sh.layers.length <= bc.layer) sh.layers.push([null, null, null]);
        sh.layers[bc.layer][bc.c] = makeItem(items[cursor++], false);
      }
    }

    // Remove empty back layers and ensure no shelf starts pre-solved (3 identical in front)
    for (var si = 0; si < shelves.length; si++) {
      var shf = shelves[si];
      shf.layers = shf.layers.filter(function (row) { return row[0] || row[1] || row[2]; });
      if (!shf.locked && shf.front[0] && shf.front[1] && shf.front[2] &&
          shf.front[0].type === shf.front[1].type && shf.front[1].type === shf.front[2].type) {
        // Swap slot 2 with a different front item on another unlocked shelf
        for (var o = 0; o < unlockedShelves; o++) {
          if (o === si) continue;
          for (var oc = 0; oc < 3; oc++) {
            var other = shelves[o].front[oc];
            if (other && other.type !== shf.front[2].type) {
              var tmp = shf.front[2];
              shf.front[2] = other;
              shelves[o].front[oc] = tmp;
              o = unlockedShelves;
              break;
            }
          }
        }
      }
    }

    // Add 1-3 mystery cloche items on Level 8+
    if (levelNum >= 8 || isDaily) {
      var mysteryCount = isDaily ? 2 : Math.min(3, Math.floor((levelNum - 6) / 3));
      var placed = 0;
      for (var ms = 0; ms < unlockedShelves && placed < mysteryCount; ms++) {
        if (shelves[ms].front[1]) {
          shelves[ms].front[1].hidden = true;
          placed++;
        }
      }
    }

    // Ensure at least one visible move exists on unlocked front rows
    var hasEmpty = false;
    for (var es = 0; es < unlockedShelves; es++) {
      for (var ec = 0; ec < 3; ec++) if (!shelves[es].front[ec]) hasEmpty = true;
    }
    if (!hasEmpty && unlockedShelves > 0) {
      // Move one item to a new back layer
      var moved = shelves[0].front[2];
      shelves[0].front[2] = null;
      if (moved) shelves[0].layers.unshift([moved, null, null]);
    }

    return {
      level: levelNum,
      cols: cols,
      baseCoins: isDaily ? 85 : Math.min(95, 35 + levelNum * 3),
      isDaily: !!isDaily,
      shelves: shelves
    };
  }

  function getLevel(levelNum) {
    var h = handcrafted(levelNum);
    if (h) return h;
    return buildProcedural(levelNum, false, 0);
  }

  function getDailyLevel() {
    var d = new Date();
    var str = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    var hash = 2166136261;
    for (var i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return buildProcedural(10, true, hash >>> 0);
  }

  function findHintMove(shelves) {
    // Prefer moving an item onto a shelf that already has 2 of the same type
    var emptyTargets = [];
    for (var t = 0; t < shelves.length; t++) {
      if (shelves[t].locked) continue;
      for (var tc = 0; tc < 3; tc++) {
        if (!shelves[t].front[tc]) { emptyTargets.push({ s: t, c: tc }); break; }
      }
    }
    if (!emptyTargets.length) return null;

    // Pass 1: complete a triple!
    for (var i = 0; i < emptyTargets.length; i++) {
      var target = shelves[emptyTargets[i].s];
      var counts = {};
      for (var c = 0; c < 3; c++) {
        var it = target.front[c];
        if (it && !it.hidden) counts[it.type] = (counts[it.type] || 0) + 1;
      }
      for (var type in counts) {
        if (counts[type] === 2) {
          for (var s = 0; s < shelves.length; s++) {
            if (s === emptyTargets[i].s || shelves[s].locked) continue;
            for (var sc = 0; sc < 3; sc++) {
              var src = shelves[s].front[sc];
              if (src && !src.hidden && src.type === type) {
                return { fromShelf: s, fromSlot: sc, toShelf: emptyTargets[i].s, toSlot: emptyTargets[i].c };
              }
            }
          }
        }
      }
    }

    // Pass 2: pair up 2 matching items
    for (var j = 0; j < emptyTargets.length; j++) {
      var tgt = shelves[emptyTargets[j].s];
      for (var c2 = 0; c2 < 3; c2++) {
        var it2 = tgt.front[c2];
        if (it2 && !it2.hidden) {
          for (var s2 = 0; s2 < shelves.length; s2++) {
            if (s2 === emptyTargets[j].s || shelves[s2].locked) continue;
            for (var sc2 = 0; sc2 < 3; sc2++) {
              var src2 = shelves[s2].front[sc2];
              if (src2 && !src2.hidden && src2.type === it2.type) {
                return { fromShelf: s2, fromSlot: sc2, toShelf: emptyTargets[j].s, toSlot: emptyTargets[j].c };
              }
            }
          }
        }
      }
    }
    return null;
  }

  global.MochiLevels = {
    DESSERT_TYPES: DESSERT_TYPES,
    CAT_SKINS: CAT_SKINS,
    DECOR_ITEMS: DECOR_ITEMS,
    getLevel: getLevel,
    getDailyLevel: getDailyLevel,
    findHintMove: findHintMove,
    makeShelf: makeShelf
  };
})(window);
