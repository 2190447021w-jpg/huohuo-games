/* Boba Cat Merge: Tea Shop — Core Game Loop, Meta Progression & SDK Integration */
(function (global) {
  'use strict';

  var Art = global.BobaArt;
  var Phys = global.BobaPhysics;
  var Audio = global.BobaAudio;
  var SDK = global.HuohuoSDK;

  var W = 440;
  var H = 640;
  var CUP = {
    left: 34,
    right: 406,
    top: 132,
    bottom: 604,
    dangerY: 162,
    dropY: 108,
    catY: 60,
  };

  var I18N = {
    en: {
      title: 'Boba Cat Merge',
      subtitle: 'Tea Shop',
      score: 'SCORE',
      best: 'BEST',
      order: 'CUSTOMER ORDER',
      next: 'NEXT UP',
      mNext: 'NEXT',
      boosters: 'CAFE BOOSTERS',
      shake: 'Shake Cup',
      mShake: 'Shake',
      pop: 'Pop Any Item',
      mPop: 'Pop',
      mEvo: 'Menu',
      watchAd: '🎬 Watch Ad',
      popHint: 'Tap any item in the cup to pop it!',
      evo: 'MERGE MENU',
      evoModal: 'Boba Merge Menu',
      controls: 'Move mouse or drag to aim · Click / Release / Space to drop',
      shopTitle: 'Cat Cafe Shop',
      tabSkins: 'Cat Baristas',
      tabThemes: 'Shop Themes',
      equip: 'Equip',
      equipped: 'Equipped',
      buy: 'Unlock',
      goTitle: 'Cup Overflowed!',
      goSub: 'Your boba cup is packed to the brim!',
      goScore: 'Score',
      goBest: 'Best',
      goCoins: 'Run Coins',
      revive: 'Revive & Clear Top 40%',
      doubleCoins: '×2 Run Coins',
      doubled: 'Coins Doubled!',
      playAgain: 'New Cup',
      langToggle: '中文',
      orderMerge: 'Merge {n} {item}',
      orderCombo: 'Hit a ×{n} Merge Combo',
      orderScore: 'Earn +{n} Score',
      toastOrder: 'Order Complete! +{c} 🪙',
      toastUnlock: 'New Discovery: {item}!',
      toastShake: 'Cup Shaken! Stirring merges!',
      toastRevive: 'Top 40% Cleared! Keep brewing!',
      toastDouble: 'Bonus! +{c} 🪙 Doubled!',
      toastPopEmpty: 'Cup is empty!',
      toastAdDeclined: 'Ad not completed',
      toastLegendary: 'GOLDEN CAT PARFAIT! +2000!',
      combo: 'COMBO ×{n}',
    },
    zh: {
      title: '喵喵奶茶合成屋',
      subtitle: '软萌物理合成',
      score: '分数',
      best: '最高分',
      order: '顾客订单',
      next: '下一个',
      mNext: '下个',
      boosters: '奶茶店道具',
      shake: '摇一摇杯子',
      mShake: '摇杯',
      pop: '消除任意球',
      mPop: '消除',
      mEvo: '图鉴',
      watchAd: '🎬 看广告免费领',
      popHint: '点击杯中任意配料即可消除！',
      evo: '合成图鉴',
      evoModal: '奶茶合成图鉴',
      controls: '移动鼠标或拖动瞄准 · 点击 / 松手 / 空格投放',
      shopTitle: '猫咪奶茶商店',
      tabSkins: '猫咪店长',
      tabThemes: '店铺主题',
      equip: '换上',
      equipped: '使用中',
      buy: '解锁',
      goTitle: '奶茶杯满出来啦！',
      goSub: '满满一杯甜蜜配料，要不要继续挑战？',
      goScore: '本局分数',
      goBest: '历史最高',
      goCoins: '本局金币',
      revive: '复活并清空顶部 40%',
      doubleCoins: '本局金币 ×2',
      doubled: '金币已翻倍！',
      playAgain: '再来一杯',
      langToggle: 'EN',
      orderMerge: '合成 {n} 个{item}',
      orderCombo: '达成 ×{n} 连锁合成',
      orderScore: '累计获得 +{n} 分',
      toastOrder: '订单完成！+{c} 🪙',
      toastUnlock: '解锁新甜品：{item}！',
      toastShake: '摇杯成功！配料翻滚中！',
      toastRevive: '顶部已清空，继续冲高分！',
      toastDouble: '翻倍奖励！额外 +{c} 🪙',
      toastPopEmpty: '杯子里还没有配料哦',
      toastAdDeclined: '广告未完整观看',
      toastLegendary: '终极黄金猫咪圣代！+2000！',
      combo: '连击 ×{n}',
    }
  };

  var ORDER_TEMPLATES = [
    { type: 'merge', tier: 3, target: 2, reward: 35 },  // Mango Pudding
    { type: 'merge', tier: 4, target: 1, reward: 40 },  // Cream Puff
    { type: 'combo', target: 3, reward: 45 },
    { type: 'merge', tier: 5, target: 1, reward: 55 },  // Taro Ball
    { type: 'score', target: 600, reward: 50 },
    { type: 'merge', tier: 6, target: 1, reward: 75 },  // Mini Milk Tea
    { type: 'combo', target: 4, reward: 65 },
    { type: 'merge', tier: 7, target: 1, reward: 110 }, // Sakura Latte
    { type: 'score', target: 1500, reward: 90 },
    { type: 'merge', tier: 8, target: 1, reward: 160 }, // Royal Boba Cup
  ];

  // Persistent state
  var save = {
    bestScore: 0,
    coins: 0,
    unlockedSkins: ['calico'],
    activeSkin: 'calico',
    unlockedThemes: ['classic'],
    activeTheme: 'classic',
    highestTier: 0,
    totalMerges: 0,
    lang: 'en',
    muted: false,
  };

  // Run state
  var world = Phys.createWorld(CUP, Art.TIERS);
  var score = 0;
  var runCoins = 0;
  var currentTier = 0;
  var nextTier = 1;
  var aimX = W * 0.5;
  var dropCooldown = 0;
  var gameOver = false;
  var paused = false;
  var popMode = false;
  var reviveUsed = false;
  var doubleUsed = false;
  var comboCount = 0;
  var comboTimer = 0;
  var catHappyTimer = 0;
  var dangerRatio = 0;
  var elapsedTime = 0;
  var shopTab = 'skins';

  // Current order state
  var orderIdx = 0;
  var orderProgress = 0;
  var orderStartScore = 0;

  // Visual FX
  var particles = [];
  var floatTexts = [];
  var shockwaves = [];

  // Keyboard movement state
  var keys = { left: false, right: false };
  var dragging = false;

  // DOM refs
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var nextCanvas = document.getElementById('next-canvas');
  var mNextCanvas = document.getElementById('m-next-canvas');
  var orderIconCanvas = document.getElementById('order-icon-canvas');

  function t(key, vars) {
    var dict = I18N[save.lang] || I18N.en;
    var s = dict[key] || I18N.en[key] || key;
    if (vars) {
      for (var k in vars) {
        s = s.replace('{' + k + '}', String(vars[k]));
      }
    }
    return s;
  }

  function tierName(idx) {
    var item = Art.TIERS[Math.max(0, Math.min(Art.TIERS.length - 1, idx))];
    return save.lang === 'zh' ? item.zh : item.en;
  }

  function showToast(msg) {
    var layer = document.getElementById('toast-layer');
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    while (layer.children.length >= 2) layer.removeChild(layer.firstChild);
    layer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2400);
  }

  function spawnParticles(x, y, color, count) {
    for (var i = 0; i < count; i++) {
      var ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      var spd = 70 + Math.random() * 170;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        r: 3 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#fff9e6' : color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  function spawnFloatText(x, y, text, color, size) {
    floatTexts.push({
      x: x,
      y: y,
      vy: -58,
      text: text,
      color: color || '#4a2e1f',
      size: size || 18,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  function spawnShockwave(x, y, maxR, color) {
    shockwaves.push({
      x: x,
      y: y,
      r: maxR * 0.35,
      maxR: maxR * 1.55,
      color: color,
      life: 0.32,
      maxLife: 0.32,
    });
  }

  function pickDropTier() {
    // Classic Suika distribution: Tiers 0..4 weighted toward smaller items
    var maxPool = save.highestTier >= 4 ? 5 : Math.min(4, Math.max(3, save.highestTier + 1));
    var weights = [32, 28, 22, 12, 6];
    var total = 0;
    for (var i = 0; i < maxPool; i++) total += weights[i];
    var roll = Math.random() * total;
    var acc = 0;
    for (var j = 0; j < maxPool; j++) {
      acc += weights[j];
      if (roll <= acc) return j;
    }
    return 0;
  }

  function clampAimX(x) {
    var r = Art.TIERS[currentTier].r;
    return Math.max(CUP.left + r + 5, Math.min(CUP.right - r - 5, x));
  }

  function persistSave() {
    if (SDK && SDK.saveData) {
      SDK.saveData(save);
    } else {
      try { localStorage.setItem('huohuo_boba_cat_merge_v1', JSON.stringify(save)); } catch (e) {}
    }
  }

  function updateHud() {
    document.getElementById('val-score').textContent = String(score);
    document.getElementById('val-best').textContent = String(save.bestScore);
    document.getElementById('val-coins').textContent = String(save.coins);
    document.getElementById('shop-coins').textContent = String(save.coins);

    var badge = document.getElementById('combo-badge');
    if (comboCount >= 2 && comboTimer > 0) {
      badge.textContent = t('combo', { n: comboCount });
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function renderNextPreview() {
    var drawOn = function (cnv, size) {
      var c = cnv.getContext('2d');
      c.clearRect(0, 0, size, size);
      var r = size * 0.34;
      Art.drawTierItem(c, nextTier, size / 2, size / 2, r, 0, 1);
    };
    drawOn(nextCanvas, nextCanvas.width);
    drawOn(mNextCanvas, mNextCanvas.width);
    document.getElementById('next-name').textContent = tierName(nextTier);
  }

  function getCurrentOrder() {
    return ORDER_TEMPLATES[orderIdx % ORDER_TEMPLATES.length];
  }

  function renderOrder() {
    var ord = getCurrentOrder();
    var desc = '';
    if (ord.type === 'merge') {
      desc = t('orderMerge', { n: ord.target, item: tierName(ord.tier) });
    } else if (ord.type === 'combo') {
      desc = t('orderCombo', { n: ord.target });
    } else {
      desc = t('orderScore', { n: ord.target });
    }

    var prog = Math.min(ord.target, orderProgress);
    var pct = Math.min(100, Math.round((prog / ord.target) * 100));

    document.getElementById('order-desc').textContent = desc;
    document.getElementById('order-reward').textContent = '+' + ord.reward + ' 🪙';
    document.getElementById('order-bar').style.width = pct + '%';
    document.getElementById('order-progress').textContent = prog + ' / ' + ord.target;

    document.getElementById('m-order-desc').textContent = desc;
    document.getElementById('m-order-prog').textContent = prog + '/' + ord.target;
    document.getElementById('m-order-rew').textContent = '+' + ord.reward + '🪙';

    var oc = orderIconCanvas.getContext('2d');
    oc.clearRect(0, 0, 56, 56);
    if (ord.type === 'merge') {
      Art.drawTierItem(oc, ord.tier, 28, 28, 20, 0, 1);
    } else if (ord.type === 'combo') {
      oc.font = 'bold 26px sans-serif';
      oc.textAlign = 'center';
      oc.textBaseline = 'middle';
      oc.fillText('🔥', 28, 30);
    } else {
      oc.font = 'bold 26px sans-serif';
      oc.textAlign = 'center';
      oc.textBaseline = 'middle';
      oc.fillText('⭐', 28, 30);
    }
  }

  function advanceOrderCheck() {
    var ord = getCurrentOrder();
    if (ord.type === 'score') {
      orderProgress = Math.max(0, score - orderStartScore);
    }
    if (orderProgress >= ord.target) {
      save.coins += ord.reward;
      runCoins += ord.reward;
      Audio.playOrderComplete();
      showToast(t('toastOrder', { c: ord.reward }));
      if (SDK && SDK.happyTime) SDK.happyTime();
      orderIdx = (orderIdx + 1) % ORDER_TEMPLATES.length;
      orderProgress = 0;
      orderStartScore = score;
      persistSave();
      updateHud();
    }
    renderOrder();
  }

  function renderEvoList(containerId) {
    var el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    for (var i = 0; i < Art.TIERS.length; i++) {
      var item = Art.TIERS[i];
      var unlocked = i <= save.highestTier;
      var row = document.createElement('div');
      row.className = 'evo-row' + (unlocked ? '' : ' locked');

      var num = document.createElement('span');
      num.className = 'evo-tier-num';
      num.textContent = String(i + 1);

      var ic = document.createElement('canvas');
      ic.width = 36;
      ic.height = 36;
      var ictx = ic.getContext('2d');
      Art.drawTierItem(ictx, i, 18, 18, 14, 0, 1);

      var nm = document.createElement('span');
      nm.textContent = save.lang === 'zh' ? item.zh : item.en;

      var pts = document.createElement('span');
      pts.className = 'evo-pts';
      pts.textContent = '+' + item.points;

      row.appendChild(num);
      row.appendChild(ic);
      row.appendChild(nm);
      row.appendChild(pts);
      el.appendChild(row);
    }
    document.getElementById('evo-count').textContent = Math.min(10, save.highestTier + 1) + ' / 10';
  }

  function applyLanguage() {
    document.documentElement.lang = save.lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('ui-title').textContent = t('title');
    document.getElementById('ui-subtitle').textContent = t('subtitle');
    document.getElementById('lbl-score').textContent = t('score');
    document.getElementById('lbl-best').textContent = t('best');
    document.getElementById('lbl-order').textContent = t('order');
    document.getElementById('lbl-next').textContent = t('next');
    document.getElementById('m-lbl-next').textContent = t('mNext');
    document.getElementById('lbl-boosters').textContent = t('boosters');
    document.getElementById('lbl-shake').textContent = t('shake');
    document.getElementById('sub-shake').textContent = t('watchAd');
    document.getElementById('lbl-pop').textContent = t('pop');
    document.getElementById('sub-pop').textContent = t('watchAd');
    document.getElementById('lbl-pop-hint').textContent = t('popHint');
    document.getElementById('m-lbl-shake').textContent = t('mShake');
    document.getElementById('m-lbl-pop').textContent = t('mPop');
    document.getElementById('m-lbl-evo').textContent = t('mEvo');
    document.getElementById('lbl-evo').textContent = t('evo');
    document.getElementById('lbl-evo-modal').textContent = t('evoModal');
    document.getElementById('lbl-controls').textContent = t('controls');
    document.getElementById('lbl-shop-title').textContent = t('shopTitle');
    document.getElementById('tab-skins').textContent = t('tabSkins');
    document.getElementById('tab-themes').textContent = t('tabThemes');
    document.getElementById('lbl-go-title').textContent = t('goTitle');
    document.getElementById('lbl-go-sub').textContent = t('goSub');
    document.getElementById('lbl-go-score').textContent = t('goScore');
    document.getElementById('lbl-go-best').textContent = t('goBest');
    document.getElementById('lbl-go-coins').textContent = t('goCoins');
    document.getElementById('lbl-revive').textContent = t('revive');
    document.getElementById('lbl-double').textContent = doubleUsed ? t('doubled') : t('doubleCoins');
    document.getElementById('lbl-play-again').textContent = t('playAgain');
    document.getElementById('btn-lang').textContent = t('langToggle');
    renderNextPreview();
    renderOrder();
    renderEvoList('evo-list');
    renderEvoList('evo-modal-list');
    renderShop();
  }

  function renderShop() {
    var grid = document.getElementById('shop-grid');
    grid.innerHTML = '';
    document.getElementById('shop-coins').textContent = String(save.coins);

    var list = shopTab === 'skins' ? Art.CAT_SKINS : Art.SHOP_THEMES;
    var unlockedArr = shopTab === 'skins' ? save.unlockedSkins : save.unlockedThemes;
    var activeId = shopTab === 'skins' ? save.activeSkin : save.activeTheme;

    for (var i = 0; i < list.length; i++) {
      (function (item) {
        var owned = unlockedArr.indexOf(item.id) !== -1;
        var equipped = activeId === item.id;
        var card = document.createElement('div');
        card.className = 'shop-item' + (equipped ? ' equipped' : '');

        var sw = document.createElement('div');
        sw.className = 'shop-swatch';
        if (shopTab === 'skins') {
          sw.style.background = '#fff6eb';
          var c = document.createElement('canvas');
          c.width = 64;
          c.height = 64;
          var cctx = c.getContext('2d');
          cctx.save();
          cctx.scale(0.85, 0.85);
          Art.drawCatBarista(cctx, 38, 42, item.id, 'happy', 0, 0);
          cctx.restore();
          sw.appendChild(c);
        } else {
          sw.style.background = 'linear-gradient(160deg, ' + item.bgTop + ', ' + item.bgBot + ')';
          sw.style.borderColor = item.cupRim;
          sw.textContent = '🧋';
          sw.style.fontSize = '24px';
        }

        var nm = document.createElement('div');
        nm.className = 'shop-name';
        nm.textContent = save.lang === 'zh' ? item.zh : item.en;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'shop-btn' + (equipped ? ' equipped' : owned ? ' owned' : '');
        if (equipped) {
          btn.textContent = t('equipped');
          btn.disabled = true;
        } else if (owned) {
          btn.textContent = t('equip');
          btn.onclick = function () {
            Audio.playClick();
            if (shopTab === 'skins') save.activeSkin = item.id;
            else save.activeTheme = item.id;
            persistSave();
            renderShop();
          };
        } else {
          btn.textContent = item.price + ' 🪙 ' + t('buy');
          btn.disabled = save.coins < item.price;
          btn.onclick = function () {
            if (save.coins < item.price) return;
            Audio.playOrderComplete();
            save.coins -= item.price;
            unlockedArr.push(item.id);
            if (shopTab === 'skins') save.activeSkin = item.id;
            else save.activeTheme = item.id;
            persistSave();
            updateHud();
            renderShop();
          };
        }

        card.appendChild(sw);
        card.appendChild(nm);
        card.appendChild(btn);
        grid.appendChild(card);
      })(list[i]);
    }
  }

  function handleMerge(newTier, x, y, isLegendary) {
    comboCount = comboTimer > 0 ? comboCount + 1 : 1;
    comboTimer = 1.45;
    catHappyTimer = 0.85;
    save.totalMerges++;

    var tierObj = Art.TIERS[newTier];
    var mult = Math.min(4, 1 + (comboCount - 1) * 0.25);
    var gainedPts = isLegendary ? 2000 : Math.round(tierObj.points * mult);
    var gainedCoins = isLegendary ? 100 : tierObj.coins;

    score += gainedPts;
    save.coins += gainedCoins;
    runCoins += gainedCoins;
    if (score > save.bestScore) save.bestScore = score;

    Audio.playMerge(newTier, comboCount);
    spawnParticles(x, y, tierObj.fill, isLegendary ? 28 : 10 + newTier * 2);
    spawnShockwave(x, y, tierObj.r, tierObj.accent);
    spawnFloatText(x, y - 10, '+' + gainedPts, '#5c2d16', isLegendary ? 24 : 17 + Math.min(6, newTier));

    if (comboCount >= 2) {
      spawnFloatText(x, y - 34, t('combo', { n: comboCount }), '#e04f6b', 16);
    }

    if (isLegendary) {
      showToast(t('toastLegendary'));
      if (SDK && SDK.happyTime) SDK.happyTime();
    } else if (newTier > save.highestTier) {
      save.highestTier = newTier;
      renderEvoList('evo-list');
      renderEvoList('evo-modal-list');
      if (newTier >= 3) {
        showToast(t('toastUnlock', { item: tierName(newTier) }));
      }
      if (newTier >= 6 && SDK && SDK.happyTime) SDK.happyTime();
    }

    // Check customer order progress
    var ord = getCurrentOrder();
    if (ord.type === 'merge' && newTier === ord.tier) {
      orderProgress++;
    } else if (ord.type === 'combo' && comboCount >= ord.target) {
      orderProgress = ord.target;
    }

    advanceOrderCheck();
    updateHud();
    persistSave();
  }

  function dropCurrentItem() {
    if (gameOver || paused || popMode || dropCooldown > 0) return;
    Audio.unlock();
    var x = clampAimX(aimX);
    world.addBody(currentTier, x, CUP.dropY, (Math.random() - 0.5) * 14, 20);
    Audio.playDrop();
    dropCooldown = 0.36;
    currentTier = nextTier;
    nextTier = pickDropTier();
    aimX = clampAimX(aimX);
    renderNextPreview();
  }

  function setPopMode(on) {
    popMode = !!on;
    document.getElementById('pop-mode-banner').classList.toggle('hidden', !popMode);
    document.getElementById('btn-pop').classList.toggle('active', popMode);
    document.getElementById('m-btn-pop').classList.toggle('active', popMode);
  }

  function triggerShakeBooster() {
    if (gameOver) return;
    Audio.unlock();
    if (world.bodies.length === 0) {
      showToast(t('toastPopEmpty'));
      return;
    }
    var runReward = function () {
      world.shakeCup();
      Audio.playShake();
      showToast(t('toastShake'));
    };
    if (SDK && SDK.showRewarded) {
      SDK.showRewarded('shake_cup').then(function (r) {
        if (r && r.rewarded) runReward();
        else showToast(t('toastAdDeclined'));
      });
    } else {
      runReward();
    }
  }

  function triggerPopBooster() {
    if (gameOver) return;
    Audio.unlock();
    if (world.bodies.length === 0) {
      showToast(t('toastPopEmpty'));
      return;
    }
    if (popMode) {
      setPopMode(false);
      return;
    }
    setPopMode(true);
  }

  function executePopOnBody(body) {
    setPopMode(false);
    var doPop = function () {
      var removed = world.removeById(body.id);
      if (removed) {
        var tierObj = Art.TIERS[removed.tier];
        spawnParticles(removed.x, removed.y, tierObj.fill, 18);
        spawnShockwave(removed.x, removed.y, removed.r, tierObj.accent);
        Audio.playPop();
      }
    };
    if (SDK && SDK.showRewarded) {
      SDK.showRewarded('pop_item').then(function (r) {
        if (r && r.rewarded) doPop();
        else showToast(t('toastAdDeclined'));
      });
    } else {
      doPop();
    }
  }

  function triggerGameOver() {
    if (gameOver) return;
    gameOver = true;
    setPopMode(false);
    Audio.playGameOver();
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();

    document.getElementById('go-score').textContent = String(score);
    document.getElementById('go-best').textContent = String(save.bestScore);
    document.getElementById('go-coins').textContent = '+' + runCoins + ' 🪙';

    var revBtn = document.getElementById('btn-revive');
    revBtn.disabled = reviveUsed;
    revBtn.style.display = reviveUsed ? 'none' : 'block';

    var dblBtn = document.getElementById('btn-double-coins');
    dblBtn.disabled = doubleUsed || runCoins <= 0;
    document.getElementById('lbl-double').textContent = doubleUsed ? t('doubled') : t('doubleCoins');

    document.getElementById('modal-gameover').classList.remove('hidden');
    persistSave();
  }

  function startNewRun(showAd) {
    var begin = function () {
      document.getElementById('modal-gameover').classList.add('hidden');
      world.reset();
      score = 0;
      runCoins = 0;
      comboCount = 0;
      comboTimer = 0;
      dangerRatio = 0;
      gameOver = false;
      reviveUsed = false;
      doubleUsed = false;
      dropCooldown = 0.2;
      orderStartScore = 0;
      orderProgress = 0;
      setPopMode(false);
      currentTier = pickDropTier();
      nextTier = pickDropTier();
      aimX = W * 0.5;
      particles = [];
      floatTexts = [];
      shockwaves = [];
      updateHud();
      renderNextPreview();
      renderOrder();
      if (SDK && SDK.gameplayStart) SDK.gameplayStart();
    };

    if (showAd && SDK && SDK.showInterstitial) {
      SDK.showInterstitial('run_restart', { minGapMs: 75000 }).then(begin);
    } else {
      begin();
    }
  }

  // Canvas pointer mapping
  function canvasPos(evt) {
    var rect = canvas.getBoundingClientRect();
    var clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    var clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H,
    };
  }

  canvas.addEventListener('pointerdown', function (e) {
    Audio.unlock();
    if (gameOver || paused) return;
    var p = canvasPos(e);
    if (popMode) {
      var hit = world.findAtPoint(p.x, p.y);
      if (hit) executePopOnBody(hit);
      return;
    }
    dragging = true;
    aimX = clampAimX(p.x);
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (gameOver || paused) return;
    var p = canvasPos(e);
    if (dragging || e.pointerType === 'mouse') {
      aimX = clampAimX(p.x);
    }
  });

  canvas.addEventListener('pointerup', function (e) {
    if (!dragging) return;
    dragging = false;
    var p = canvasPos(e);
    aimX = clampAimX(p.x);
    dropCurrentItem();
  });

  canvas.addEventListener('pointercancel', function () {
    dragging = false;
  });

  // Keyboard support
  window.addEventListener('keydown', function (e) {
    if (gameOver || paused) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      keys.left = true;
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      keys.right = true;
    } else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault();
      dropCurrentItem();
    }
  });

  window.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  // UI buttons
  document.getElementById('btn-lang').onclick = function () {
    Audio.playClick();
    save.lang = save.lang === 'en' ? 'zh' : 'en';
    persistSave();
    applyLanguage();
  };

  document.getElementById('btn-mute').onclick = function () {
    save.muted = !save.muted;
    Audio.setUserMuted(save.muted);
    document.getElementById('btn-mute').textContent = save.muted ? '🔇' : '🔊';
    persistSave();
  };

  document.getElementById('btn-restart').onclick = function () {
    Audio.playClick();
    startNewRun(true);
  };

  document.getElementById('btn-shop').onclick = function () {
    Audio.playClick();
    renderShop();
    document.getElementById('modal-shop').classList.remove('hidden');
  };
  document.getElementById('btn-shop-close').onclick = function () {
    Audio.playClick();
    document.getElementById('modal-shop').classList.add('hidden');
  };
  document.getElementById('tab-skins').onclick = function () {
    Audio.playClick();
    shopTab = 'skins';
    document.getElementById('tab-skins').classList.add('active');
    document.getElementById('tab-themes').classList.remove('active');
    renderShop();
  };
  document.getElementById('tab-themes').onclick = function () {
    Audio.playClick();
    shopTab = 'themes';
    document.getElementById('tab-themes').classList.add('active');
    document.getElementById('tab-skins').classList.remove('active');
    renderShop();
  };

  document.getElementById('m-btn-evo').onclick = function () {
    Audio.playClick();
    renderEvoList('evo-modal-list');
    document.getElementById('modal-evo').classList.remove('hidden');
  };
  document.getElementById('btn-evo-close').onclick = function () {
    Audio.playClick();
    document.getElementById('modal-evo').classList.add('hidden');
  };

  document.getElementById('btn-shake').onclick = triggerShakeBooster;
  document.getElementById('m-btn-shake').onclick = triggerShakeBooster;
  document.getElementById('btn-pop').onclick = triggerPopBooster;
  document.getElementById('m-btn-pop').onclick = triggerPopBooster;
  document.getElementById('btn-pop-cancel').onclick = function () { setPopMode(false); };

  document.getElementById('btn-revive').onclick = function () {
    if (reviveUsed) return;
    var doRevive = function () {
      reviveUsed = true;
      var removed = world.clearTopPercent(0.4);
      for (var i = 0; i < removed.length; i++) {
        spawnParticles(removed[i].x, removed[i].y, Art.TIERS[removed[i].tier].fill, 10);
      }
      gameOver = false;
      dangerRatio = 0;
      document.getElementById('modal-gameover').classList.add('hidden');
      Audio.playOrderComplete();
      showToast(t('toastRevive'));
      if (SDK && SDK.gameplayStart) SDK.gameplayStart();
    };
    if (SDK && SDK.showRewarded) {
      SDK.showRewarded('revive_clear').then(function (r) {
        if (r && r.rewarded) doRevive();
        else showToast(t('toastAdDeclined'));
      });
    } else {
      doRevive();
    }
  };

  document.getElementById('btn-double-coins').onclick = function () {
    if (doubleUsed || runCoins <= 0) return;
    var doDouble = function () {
      doubleUsed = true;
      var bonus = runCoins;
      save.coins += bonus;
      runCoins += bonus;
      document.getElementById('go-coins').textContent = '+' + runCoins + ' 🪙';
      document.getElementById('btn-double-coins').disabled = true;
      document.getElementById('lbl-double').textContent = t('doubled');
      Audio.playOrderComplete();
      showToast(t('toastDouble', { c: bonus }));
      updateHud();
      persistSave();
    };
    if (SDK && SDK.showRewarded) {
      SDK.showRewarded('double_coins').then(function (r) {
        if (r && r.rewarded) doDouble();
        else showToast(t('toastAdDeclined'));
      });
    } else {
      doDouble();
    }
  };

  document.getElementById('btn-play-again').onclick = function () {
    Audio.playClick();
    startNewRun(true);
  };

  // Main render & fixed-timestep update loop
  function render() {
    Art.drawBackdrop(ctx, W, H, CUP, save.activeTheme, elapsedTime);

    // Aim guide line + cat barista + held item
    var mood = dangerRatio > 0.15 ? 'nervous' : catHappyTimer > 0 ? 'happy' : 'idle';
    if (!gameOver && !popMode) {
      ctx.save();
      ctx.strokeStyle = 'rgba(138, 92, 66, 0.28)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(aimX, CUP.dropY + Art.TIERS[currentTier].r);
      ctx.lineTo(aimX, CUP.bottom - 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    Art.drawCatBarista(ctx, aimX, CUP.catY, save.activeSkin, mood, elapsedTime, dangerRatio);

    if (!gameOver && dropCooldown <= 0.1 && !popMode) {
      Art.drawTierItem(ctx, currentTier, aimX, CUP.dropY, Art.TIERS[currentTier].r, 0, 1);
    }

    // Physics bodies
    var bodies = world.bodies;
    for (var i = 0; i < bodies.length; i++) {
      var b = bodies[i];
      Art.drawTierItem(ctx, b.tier, b.x, b.y, b.r, b.angle, b.scale);
      if (popMode) {
        ctx.save();
        ctx.strokeStyle = 'rgba(231, 123, 139, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Shockwaves
    for (var s = 0; s < shockwaves.length; s++) {
      var sw = shockwaves[s];
      var alpha = sw.life / sw.maxLife;
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha * 0.75;
      ctx.lineWidth = 4 * alpha;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (var p = 0; p < particles.length; p++) {
      var pt = particles[p];
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glass cup rim & danger line on top
    Art.drawCupOverlay(ctx, CUP, save.activeTheme, dangerRatio, elapsedTime);

    // Floating score / combo text
    for (var f = 0; f < floatTexts.length; f++) {
      var ft = floatTexts[f];
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.6));
      ctx.font = '900 ' + ft.size + 'px Nunito, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  var lastTs = 0;
  var accum = 0;
  var FIXED_DT = 1 / 60;

  function tick(ts) {
    requestAnimationFrame(tick);
    if (!lastTs) lastTs = ts;
    var rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!paused) {
      elapsedTime += rawDt;
      if (keys.left) aimX = clampAimX(aimX - 280 * rawDt);
      if (keys.right) aimX = clampAimX(aimX + 280 * rawDt);
      if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - rawDt);
      if (catHappyTimer > 0) catHappyTimer = Math.max(0, catHappyTimer - rawDt);
      if (comboTimer > 0) {
        comboTimer -= rawDt;
        if (comboTimer <= 0) {
          comboCount = 0;
          updateHud();
        }
      }

      if (!gameOver) {
        accum += rawDt;
        while (accum >= FIXED_DT) {
          var res = world.step(FIXED_DT, {
            onMerge: handleMerge,
            onBounce: function (intensity) { Audio.playBounce(intensity); },
          });
          dangerRatio = res.dangerRatio;
          if (res.isOverflow) {
            triggerGameOver();
            break;
          }
          accum -= FIXED_DT;
        }
      }

      // Update FX
      for (var i = particles.length - 1; i >= 0; i--) {
        var pt = particles[i];
        pt.vy += 420 * rawDt;
        pt.x += pt.vx * rawDt;
        pt.y += pt.vy * rawDt;
        pt.life -= rawDt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (var j = shockwaves.length - 1; j >= 0; j--) {
        var sw = shockwaves[j];
        sw.r += (sw.maxR - sw.r) * Math.min(1, rawDt * 14);
        sw.life -= rawDt;
        if (sw.life <= 0) shockwaves.splice(j, 1);
      }
      for (var k = floatTexts.length - 1; k >= 0; k--) {
        var ft = floatTexts[k];
        ft.y += ft.vy * rawDt;
        ft.life -= rawDt;
        if (ft.life <= 0) floatTexts.splice(k, 1);
      }
    }

    render();
  }

  // Boot with HuohuoSDK
  function boot() {
    if (SDK) {
      SDK.gameLoadingStart();
      SDK.onPause(function () {
        paused = true;
        Audio.setPaused(true);
      });
      SDK.onResume(function () {
        paused = false;
        Audio.setPaused(false);
      });
      SDK.onHostMute(function (m) {
        Audio.setHostMuted(m);
      });
      SDK.init({ saveKey: 'huohuo_boba_cat_merge_v1' }).then(function () {
        return SDK.loadData();
      }).then(function (loaded) {
        if (loaded && typeof loaded === 'object') {
          for (var k in loaded) {
            if (Object.prototype.hasOwnProperty.call(save, k)) save[k] = loaded[k];
          }
        }
        Audio.setUserMuted(save.muted);
        document.getElementById('btn-mute').textContent = save.muted ? '🔇' : '🔊';
        applyLanguage();
        startNewRun(false);
        SDK.gameLoadingFinished();
        requestAnimationFrame(tick);
      });
    } else {
      applyLanguage();
      startNewRun(false);
      requestAnimationFrame(tick);
    }
  }

  // Verification / QA helper
  global.__BOBA_DEBUG__ = {
    getState: function () {
      return {
        score: score,
        bestScore: save.bestScore,
        coins: save.coins,
        bodyCount: world.bodies.length,
        highestTier: save.highestTier,
        totalMerges: save.totalMerges,
        currentTier: currentTier,
        nextTier: nextTier,
        gameOver: gameOver,
        lang: save.lang,
      };
    },
    dropAt: function (x, forcedTier) {
      if (typeof forcedTier === 'number') currentTier = forcedTier;
      aimX = clampAimX(x);
      dropCooldown = 0;
      dropCurrentItem();
    },
    setTier: function (tier) {
      currentTier = tier;
      renderNextPreview();
    },
  };

  boot();
})(window);
