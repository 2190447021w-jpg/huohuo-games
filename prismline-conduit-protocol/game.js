/* Prismline: Conduit Protocol — tactical laser-routing puzzle with roguelite relic drafts. Zero dependencies. */
(function (global) {
  'use strict';

  var SDK = global.HuohuoSDK || null;
  var Audio = global.HexAudio;
  var SAVE_KEY = 'prismline_profile_v1';
  var INTERSTITIAL_COOLDOWN_MS = 75000;
  var COLS = 6, ROWS = 8;
  var CAMPAIGN_STAGES = 20, DAILY_GRIDS = 8;
  var CN_ONLY = !!global.PRISMLINE_CN;

  // directions: 0=N 1=E 2=S 3=W
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function rotMask(m, k) { k = ((k % 4) + 4) % 4; for (var i = 0; i < k; i++) m = ((m << 1) | (m >> 3)) & 15; return m; }
  function dirBetween(a, b) { // direction from cell a to adjacent cell b
    if (b.x === a.x && b.y === a.y - 1) return 0;
    if (b.x === a.x + 1 && b.y === a.y) return 1;
    if (b.x === a.x && b.y === a.y + 1) return 2;
    return 3;
  }

  // ------------------------------------------------------------------ i18n
  var STR = {
    en: {
      title: 'PRISMLINE', sub: 'CONDUIT PROTOCOL', campaign: 'Campaign', endless: 'Endless', daily: 'Daily Grid',
      stage: 'STAGE', grid: 'GRID', day: 'DAILY', score: 'SCORE', target: 'RECEIVERS', pulses: 'PULSES', chain: 'CHAIN',
      supply: 'CONDUIT SUPPLY', supplyNote: 'tap a part, then tap an empty socket',
      undo: 'UNDO', swap: 'SWAP', ad: '▶ AD', free: 'FREE',
      hint: 'Tap to rotate · Pick supply, tap empty socket',
      hintPlace: 'Tap an empty socket to install the selected part',
      chooseRelic: 'CHOOSE A TACTICAL RELIC', stageCleared: 'STAGE {n} CLEARED', gridCleared: 'GRID {n} CLEARED',
      reroll: '▶ Reroll Relics (Watch Ad)', rerolled: 'Relics rerolled', skip: 'Skip', lvl: 'LV', maxed: 'MAX',
      budgetOut: 'PULSE BUDGET EXHAUSTED', reactorOffline: 'REACTOR OFFLINE',
      reviveText: 'Emergency recharge restores 6 pulses so you can finish routing this grid.',
      revive: '▶ Emergency Recharge (Watch Ad)', endRun: 'End Run', revived: 'Reactor recharged: +6 pulses',
      runComplete: 'RUN COMPLETE', campaignComplete: 'CAMPAIGN COMPLETE', dailyDone: 'DAILY GRID COMPLETE', report: 'CIRCUIT REPORT',
      receivers: 'RECEIVERS', bestChain: 'BEST CHAIN', shards: 'PRISM SHARDS', doubleShards: '▶ 2× Prism Shards (Watch Ad)', doubled: 'Prism shards doubled',
      again: 'Play Again', workshop: 'WORKSHOP', upgrades: 'PERMANENT UPGRADES', frames: 'REACTOR FRAMES',
      equip: 'EQUIP', equipped: 'EQUIPPED', upgrade: 'UPGRADE', max: 'MAX',
      adSkipped: 'Ad not completed — no reward granted', cantUndo: 'Nothing to undo', undoDone: 'Last pulse undone', swapDone: 'Supply refreshed',
      lockedMsg: 'Sealed conduit — charge a receiver to release the seals', noRotate: 'This part cannot be rotated',
      occupied: 'Socket occupied — pick an empty socket', gridOnline: 'GRID ONLINE', overcharge: 'OVERCHARGE', sync: 'FULL SYNC',
      notEnough: 'Not enough Prism Shards', langBtn: '中文', relicTaken: 'Relic installed', dailyBest: 'Today best',
      mechPrism: 'New: Prisms split one beam into three', mechCap: 'New: Capacitors boost the beam passing through',
      mechSeal: 'New: Sealed conduits unlock once a receiver is charged', mechMirror: 'New: Diagonal mirrors bend beams 90°',
      mechFilter: 'New: Filters only pass beams amplified by a capacitor', mechUnstable: 'New: Unstable conduits shift every 3 pulses',
      mechDual: 'New: Second reactor online', stageIntro: 'STAGE {n}', gridIntro: 'GRID {n}'
    },
    zh: {
      title: '棱镜回路', sub: '战术导流', campaign: '战役', endless: '无尽回路', daily: '每日电网',
      stage: '关卡', grid: '电网', day: '每日', score: '得分', target: '接收器', pulses: '脉冲', chain: '连锁',
      supply: '导管补给', supplyNote: '先点选零件，再点空插槽安装',
      undo: '撤回', swap: '换件', ad: '▶ 广告', free: '免费',
      hint: '点击导管旋转 · 点选补给零件可填入空插槽',
      hintPlace: '点击空插槽安装选中的零件',
      chooseRelic: '选择一个战术遗物', stageCleared: '第 {n} 关完成', gridCleared: '第 {n} 电网完成',
      reroll: '▶ 重随遗物（观看广告）', rerolled: '已重新抽取遗物', skip: '跳过', lvl: '等级', maxed: '满级',
      budgetOut: '脉冲次数耗尽', reactorOffline: '反应堆离线',
      reviveText: '紧急充能可恢复 6 次脉冲，让你继续完成本电网的导流。',
      revive: '▶ 紧急充能（观看广告）', endRun: '结束本局', revived: '反应堆已充能：脉冲 +6',
      runComplete: '本局结束', campaignComplete: '战役通关', dailyDone: '每日电网完成', report: '回路报告',
      receivers: '接收器', bestChain: '最高连锁', shards: '棱镜碎片', doubleShards: '▶ 棱镜碎片 ×2（观看广告）', doubled: '棱镜碎片已翻倍',
      again: '再来一局', workshop: '工坊', upgrades: '永久升级', frames: '反应堆框架',
      equip: '装备', equipped: '已装备', upgrade: '升级', max: '满级',
      adSkipped: '广告未看完，未发放奖励', cantUndo: '没有可撤回的操作', undoDone: '已撤回上一次脉冲', swapDone: '补给已刷新',
      lockedMsg: '导管已封印 — 点亮任意接收器即可解除', noRotate: '这个零件无法旋转',
      occupied: '插槽已被占用 — 请选择空插槽', gridOnline: '电网接通', overcharge: '过载增幅', sync: '全网同步',
      notEnough: '棱镜碎片不足', langBtn: 'EN', relicTaken: '遗物已装配', dailyBest: '今日最佳',
      mechPrism: '新机制：棱镜把一束光分成三束', mechCap: '新机制：电容会增强穿过的光束',
      mechSeal: '新机制：封印导管在点亮接收器后解除', mechMirror: '新机制：斜面反射镜让光束转弯 90°',
      mechFilter: '新机制：滤光片只允许经电容增强的光束通过', mechUnstable: '新机制：失稳导管每 3 次脉冲自动转动',
      mechDual: '新机制：第二座反应堆上线', stageIntro: '第 {n} 关', gridIntro: '第 {n} 电网'
    }
  };
  var lang = CN_ONLY ? 'zh' : 'en';
  function t(k, vars) {
    var s = (STR[lang] && STR[lang][k]) || STR.en[k] || k;
    if (vars) for (var v in vars) s = s.replace('{' + v + '}', vars[v]);
    return s;
  }

  // ------------------------------------------------------------------ rng
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  // ------------------------------------------------------------------ relics & meta
  var RELICS = [
    { id: 'refractor', ico: '◇', max: 2, en: ['Twin Refractor', 'Prisms in the supply split beams with +1 power'], zh: ['双生折射', '补给中的棱镜分光时威力 +1'] },
    { id: 'capacitor', ico: '▮', max: 2, en: ['Capacitor Bank', 'Capacitors add +1 extra beam power'], zh: ['电容组', '电容额外增加 1 点光束威力'] },
    { id: 'cascade', ico: '≋', max: 3, en: ['Cascade Coil', 'Each charged receiver beyond the first scores +60% more'], zh: ['级联线圈', '同一脉冲中第 2 个起每个接收器多得 60% 分'] },
    { id: 'flywheel', ico: '◉', max: 2, en: ['Pulse Flywheel', '+3 pulses at the start of every grid'], zh: ['脉冲飞轮', '每个电网开始时脉冲 +3'] },
    { id: 'salvage', ico: '↶', max: 2, en: ['Salvage Protocol', 'One free tactical undo per grid'], zh: ['回收协议', '每个电网获得 1 次免费战术撤回'] },
    { id: 'overclock', ico: '⚡', max: 3, en: ['Overclock', 'Chain multiplier grows 50% faster'], zh: ['超频', '连锁倍率提升速度 +50%'] },
    { id: 'mirror', ico: '◢', max: 2, en: ['Mirror Polish', 'Beams leaving a mirror gain +1 power'], zh: ['镜面抛光', '光束离开反射镜时威力 +1'] },
    { id: 'sync', ico: '✹', max: 2, en: ['Sync Resonator', 'Charging every receiver in one pulse scores ×2 instead of ×1.5'], zh: ['同步谐振', '单脉冲点亮全部接收器时得分 ×2（原 ×1.5）'] },
    { id: 'supply', ico: '▤', max: 1, en: ['Expanded Supply', 'Supply rack holds 4 parts instead of 3'], zh: ['扩容补给', '补给架从 3 个零件扩展为 4 个'] },
    { id: 'extractor', ico: '◆', max: 3, en: ['Shard Extractor', '+40% Prism Shards earned'], zh: ['碎片萃取', '获得的棱镜碎片 +40%'] },
    { id: 'stabilizer', ico: '⊕', max: 1, en: ['Gyro Stabilizer', 'Unstable conduits shift half as often'], zh: ['陀螺稳定', '失稳导管转动频率减半'] },
    { id: 'lastpulse', ico: '✦', max: 2, en: ['Last Pulse', 'Pulses fired with 3 or fewer remaining score ×2'], zh: ['末段脉冲', '剩余 3 次及以下脉冲时得分 ×2'] }
  ];
  var UPGRADES = [
    { id: 'reserve', ico: '◉', max: 3, costs: [40, 90, 160], en: ['Reserve Charge', '+1 starting pulse per level'], zh: ['储备电荷', '每级初始脉冲 +1'] },
    { id: 'salvage', ico: '↶', max: 2, costs: [60, 140], en: ['Field Salvage', '+1 free undo at the start of each run'], zh: ['战地回收', '每局开始免费撤回 +1'] },
    { id: 'yield', ico: '◆', max: 3, costs: [50, 110, 200], en: ['Shard Yield', '+20% Prism Shards per level'], zh: ['碎片产量', '每级棱镜碎片 +20%'] },
    { id: 'kit', ico: '◇', max: 1, costs: [120], en: ['Prism Kit', 'Start every run with the Twin Refractor relic'], zh: ['棱镜套件', '每局开始自带「双生折射」遗物'] }
  ];
  var FRAMES = [
    { id: 'obsidian', cost: 0, beam: '#22D3EE', brass: '#C9A24B', brassHi: '#F0D58C', plate: '#151B27', bg: '#0B0E14', en: ['Obsidian', 'Standard issue reactor frame'], zh: ['黑曜石', '制式反应堆框架'] },
    { id: 'brass', cost: 80, beam: '#FBBF24', brass: '#B08D57', brassHi: '#E8CF95', plate: '#1C1812', bg: '#100D09', en: ['Brass Foundry', 'Warm amber beam'], zh: ['黄铜铸造', '暖琥珀色光束'] },
    { id: 'cryo', cost: 150, beam: '#A5F3FC', brass: '#7C8DA6', brassHi: '#D6E2F0', plate: '#101A26', bg: '#070C14', en: ['Cryo Lab', 'Pale ice beam, steel conduits'], zh: ['低温实验室', '淡冰色光束与钢制导管'] },
    { id: 'crimson', cost: 240, beam: '#FB7185', brass: '#9F6B5A', brassHi: '#E7B8A4', plate: '#1E1216', bg: '#110A0D', en: ['Crimson Core', 'Rose beam, copper conduits'], zh: ['绯红核心', '玫瑰色光束与铜制导管'] },
    { id: 'verdant', cost: 320, beam: '#34D399', brass: '#8A8F5A', brassHi: '#D5D9A0', plate: '#111A16', bg: '#080F0C', en: ['Verdant Array', 'Emerald beam'], zh: ['翠影阵列', '翠绿色光束'] }
  ];

  var profile = {
    shards: 0, bestCampaign: 0, bestEndless: 0, dailyBest: {}, campaignStage: 1, lang: CN_ONLY ? 'zh' : 'en', muted: false,
    firstAction: false, frame: 'obsidian', up: { reserve: 0, salvage: 0, yield: 0, kit: 0 }
  };

  // ------------------------------------------------------------------ state
  var S = null;
  function newRunState(mode) {
    return {
      mode: mode, stage: 1, score: 0, grid: null, rows: ROWS, supply: [], supplySize: 3, selected: -1,
      pulsesLeft: 0, pulsesMax: 0, chain: 0, bestChain: 1, recvTotal: 0, target: 0, stageScore: 0,
      relics: {}, history: null, freeUndo: 0, revived: false, over: false, cleared: false, won: false,
      runShards: 0, sealsReleased: false, gameplayStarted: false, pulseCount: 0, lastGain: 0, doubled: false,
      beam: null, draftOffer: [], summaryShards: 0, pendingNext: null
    };
  }
  function relic(id) { return S.relics[id] || 0; }

  // ------------------------------------------------------------------ grid generation
  function idx(x, y) { return y * COLS + x; }
  function inside(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS; }
  function mechLevel(n) { return n; }

  function featuresFor(n, mode) {
    var f = { recv: 2, branches: 0, prism: false, cap: false, seal: false, mirror: false, filter: false, unstable: false, dual: false, blocks: 0, decoy: 0.25 };
    if (n >= 1) { f.branches = 1; }
    if (n >= 2) { f.recv = 3; f.branches = 1; }
    if (n >= 3) { f.prism = true; }
    if (n >= 4) { f.cap = true; f.blocks = 2; }
    if (n >= 5) { f.seal = true; f.recv = 4; f.branches = 2; }
    if (n >= 6) { f.mirror = true; }
    if (n >= 7) { f.filter = true; }
    if (n >= 8) { f.unstable = true; }
    if (n >= 9) { f.dual = true; f.recv = 5; f.branches = 3; }
    if (n >= 11) { f.blocks = 3; f.decoy = 0.35; }
    if (n >= 14) { f.recv = 6; f.branches = 3; }
    if (mode === 'daily') { f.recv = Math.min(6, 3 + Math.floor(n / 2)); }
    return f;
  }

  function generateGrid(seed, n, mode) {
    var rng = mulberry32(seed);
    var f = featuresFor(n, mode);
    var attempt = 0;
    for (attempt = 0; attempt < 60; attempt++) {
      var g = tryGenerate(rng, n, f);
      if (g) return g;
    }
    // fallback: very small guaranteed layout
    return tryGenerate(mulberry32(seed ^ 0x9e3779b9), 1, featuresFor(1, mode)) || null;
  }

  function tryGenerate(rng, n, f) {
    var cells = [];
    for (var i = 0; i < COLS * ROWS; i++) cells.push({ kind: 'empty', mask: 0, locked: false, unstable: false, orient: 0, charged: false, fixed: false });
    var srcRows = [];
    var r1 = 1 + Math.floor(rng() * (ROWS - 2));
    srcRows.push(r1);
    if (f.dual) {
      var r2 = r1 < ROWS / 2 ? r1 + 2 + Math.floor(rng() * 2) : r1 - 2 - Math.floor(rng() * 2);
      r2 = Math.max(0, Math.min(ROWS - 1, r2));
      if (r2 !== r1) srcRows.push(r2);
    }
    var sources = srcRows.map(function (r) { return { x: 0, y: r }; });
    var onPath = {};
    sources.forEach(function (s) { cells[idx(s.x, s.y)].kind = 'source'; onPath[idx(s.x, s.y)] = true; });
    var parent = {}; // idx -> previous idx on tree
    var treeDirs = {}; // idx -> bitmask of tree connections
    function addConn(a, b) {
      var d = dirBetween(a, b);
      treeDirs[idx(a.x, a.y)] = (treeDirs[idx(a.x, a.y)] || 0) | (1 << d);
      treeDirs[idx(b.x, b.y)] = (treeDirs[idx(b.x, b.y)] || 0) | (1 << ((d + 2) % 4));
    }
    var receivers = [];
    var ends = [];
    // main paths from each source
    for (var si = 0; si < sources.length; si++) {
      var cur = { x: sources[si].x, y: sources[si].y };
      var len = 0, maxLen = 7 + Math.floor(rng() * 4) + Math.min(4, n);
      var prevDir = 1;
      var guard = 0;
      while (guard++ < 200) {
        var opts = [];
        for (var d = 0; d < 4; d++) {
          var nx = cur.x + DX[d], ny = cur.y + DY[d];
          if (!inside(nx, ny)) continue;
          if (onPath[idx(nx, ny)]) continue;
          // keep some spacing: avoid cells adjacent to path except predecessor
          var adj = 0;
          for (var k = 0; k < 4; k++) { var ax = nx + DX[k], ay = ny + DY[k]; if (inside(ax, ay) && onPath[idx(ax, ay)] && !(ax === cur.x && ay === cur.y)) adj++; }
          if (adj > 0) continue;
          var w = 1;
          if (d === 1) w = 4; // prefer rightwards
          if (d === (prevDir + 2) % 4) w = 0; // no immediate backtrack
          if (nx === 0 && d !== 1) w = Math.min(w, 1);
          for (var q = 0; q < w; q++) opts.push(d);
        }
        var canEnd = len >= 4 && cur.x >= 2;
        if (!opts.length || (len >= maxLen && canEnd) || (canEnd && rng() < 0.12 + len * 0.02)) {
          if (canEnd) { ends.push(cur); break; }
          if (!opts.length) { return null; }
        }
        var dd = opts[Math.floor(rng() * opts.length)];
        var nc = { x: cur.x + DX[dd], y: cur.y + DY[dd] };
        onPath[idx(nc.x, nc.y)] = true;
        parent[idx(nc.x, nc.y)] = idx(cur.x, cur.y);
        addConn(cur, nc);
        cur = nc; prevDir = dd; len++;
      }
      if (ends.indexOf(cur) < 0) { return null; }
    }
    // branches
    var branchEnds = [];
    for (var b = 0; b < f.branches; b++) {
      var pathCells = Object.keys(onPath).map(Number).filter(function (id) { return cells[id].kind !== 'source' && ends.indexOf(null) < 0 && !ends.concat(branchEnds).some(function (e) { return idx(e.x, e.y) === id; }); });
      var made = false;
      for (var tries = 0; tries < 40 && !made; tries++) {
        var startId = pathCells[Math.floor(rng() * pathCells.length)];
        var st = { x: startId % COLS, y: Math.floor(startId / COLS) };
        var c2 = st, plen = 0, pd = -1;
        var tempPath = [];
        var tempOn = {};
        var g2 = 0;
        while (g2++ < 30) {
          var o2 = [];
          for (var d2 = 0; d2 < 4; d2++) {
            var bx = c2.x + DX[d2], by = c2.y + DY[d2];
            if (!inside(bx, by)) continue;
            var bid = idx(bx, by);
            if (onPath[bid] || tempOn[bid]) continue;
            var adj2 = 0;
            for (var k2 = 0; k2 < 4; k2++) {
              var qx = bx + DX[k2], qy = by + DY[k2];
              if (!inside(qx, qy)) continue;
              var qid = idx(qx, qy);
              if ((onPath[qid] || tempOn[qid]) && !(qx === c2.x && qy === c2.y)) adj2++;
            }
            if (adj2 > 0) continue;
            if (pd >= 0 && d2 === (pd + 2) % 4) continue;
            o2.push(d2);
          }
          if (!o2.length || (plen >= 2 && rng() < 0.45)) break;
          var ch = o2[Math.floor(rng() * o2.length)];
          var nn = { x: c2.x + DX[ch], y: c2.y + DY[ch] };
          tempPath.push({ from: c2, to: nn });
          tempOn[idx(nn.x, nn.y)] = true;
          c2 = nn; pd = ch; plen++;
        }
        if (plen >= 2 && c2.x >= 1) {
          tempPath.forEach(function (sg) {
            var fid = idx(sg.from.x, sg.from.y), tid = idx(sg.to.x, sg.to.y);
            onPath[tid] = true; parent[tid] = fid; addConn(sg.from, sg.to);
            cells[tid].kind = 'conduit';
          });
          branchEnds.push(c2);
          made = true;
        }
      }
    }
    // mark path conduits
    Object.keys(onPath).forEach(function (id) { id = Number(id); if (cells[id].kind === 'empty') cells[id].kind = 'conduit'; });
    // receivers: ends + branch ends (trim to feature count)
    var recvCells = ends.concat(branchEnds);
    while (recvCells.length > f.recv) {
      // convert extra branch end into conduit ending (still counts) -> instead extend target by leaving as dead conduit
      var rem = recvCells.pop();
      cells[idx(rem.x, rem.y)].kind = 'conduit';
    }
    if (recvCells.length < 2) { return null; }
    recvCells.forEach(function (c) { cells[idx(c.x, c.y)].kind = 'recv'; });

    // assign conduit shapes from tree connections; insert special parts
    var conduitIds = [];
    for (var ci = 0; ci < cells.length; ci++) if (cells[ci].kind === 'conduit') conduitIds.push(ci);
    conduitIds.forEach(function (id) {
      var c = cells[id];
      var m = treeDirs[id] || 0;
      if (cells[id].kind === 'source') return;
      c.mask = m || 10;
    });
    sources.forEach(function (s) { cells[idx(s.x, s.y)].mask = treeDirs[idx(s.x, s.y)] || 2; });
    function degree(m) { var n2 = 0; for (var z = 0; z < 4; z++) if (m & (1 << z)) n2++; return n2; }
    function isStraight(m) { return m === 5 || m === 10; }
    function shuffle(arr) { for (var z = arr.length - 1; z > 0; z--) { var j = Math.floor(rng() * (z + 1)); var tmp = arr[z]; arr[z] = arr[j]; arr[j] = tmp; } return arr; }
    var straightIds = shuffle(conduitIds.filter(function (id) { return isStraight(cells[id].mask); }));
    var junctionIds = shuffle(conduitIds.filter(function (id) { return degree(cells[id].mask) >= 3; }));
    var bendIds = shuffle(conduitIds.filter(function (id) { return degree(cells[id].mask) === 2 && !isStraight(cells[id].mask); }));
    function pickFrom(list) { while (list.length) { var id = list.pop(); if (cells[id].kind === 'conduit') return id; } return -1; }
    var specials = [];
    if (f.prism && junctionIds.length) { var pid = junctionIds.pop(); cells[pid].kind = 'prism'; specials.push(pid); }
    else if (f.prism && straightIds.length > 1) { var pid2 = pickFrom(straightIds); if (pid2 >= 0) { cells[pid2].kind = 'prism'; specials.push(pid2); } }
    if (f.cap) { var cid = pickFrom(straightIds); if (cid >= 0) { cells[cid].kind = 'cap'; specials.push(cid); } }
    if (f.mirror && bendIds.length) { var mid = bendIds.pop(); cells[mid].kind = 'mirror'; cells[mid].orient = cells[mid].mask; specials.push(mid); }
    if (f.filter && f.cap) { var fid2 = pickFrom(straightIds); if (fid2 >= 0) { cells[fid2].kind = 'filter'; specials.push(fid2); } }

    // scramble rotations of rotatable conduits; choose scramble with lowest initial charged count
    var rotIds = conduitIds.filter(function (id) { var c = cells[id]; return c.kind !== 'mirror' && c.kind !== 'prism' && degree(c.mask) < 4 && !(c.kind !== 'conduit' && isStraight(c.mask) && c.kind !== 'conduit' && false); });
    rotIds = rotIds.filter(function (id) { var c = cells[id]; if (c.kind === 'cap' || c.kind === 'filter') return !isStraight(c.mask) ? true : true; return true; });
    var solution = {};
    conduitIds.forEach(function (id) { solution[id] = cells[id].kind === 'mirror' ? cells[id].orient : cells[id].mask; });
    var bestScr = null, bestCharged = 1e9;
    for (var sc = 0; sc < 14; sc++) {
      var scr = {};
      rotIds.forEach(function (id) {
        var c = cells[id];
        var base = c.mask;
        var choices = [1, 2, 3];
        if (isStraight(base) || degree(base) === 4) choices = [1, 3];
        if (c.kind === 'prism') choices = [0];
        scr[id] = choices[Math.floor(rng() * choices.length)];
      });
      rotIds.forEach(function (id) { cells[id].mask = rotMask(solution[id], scr[id]); });
      var res = simulate(cells, sources, {});
      if (res.charged < bestCharged) { bestCharged = res.charged; bestScr = scr; }
      if (bestCharged === 0 && sc > 3) break;
    }
    rotIds.forEach(function (id) { cells[id].mask = rotMask(solution[id], bestScr[id] || 1); });
    // solution check: restoring the generated solution must charge every receiver
    var scrNow = rotIds.map(function (id) { var c = cells[id]; return c.kind === 'mirror' ? c.orient : c.mask; });
    rotIds.forEach(function (id) { cells[id].mask = solution[id]; });
    var solRes = simulate(cells, sources, {});
    rotIds.forEach(function (id, ix) { cells[id].mask = scrNow[ix]; });
    if (solRes.charged < recvCells.length) {
      var fixedAny = false;
      cells.forEach(function (c) { if (c.kind === 'filter') { c.kind = 'conduit'; fixedAny = true; } });
      if (fixedAny) {
        rotIds.forEach(function (id) { cells[id].mask = solution[id]; });
        solRes = simulate(cells, sources, {});
        rotIds.forEach(function (id, ix) { cells[id].mask = scrNow[ix]; });
      }
      if (solRes.charged < recvCells.length) return null;
    }
    if (bestCharged >= recvCells.length) return null; // already solved or trivial

    // seals & unstable
    var sealCands = shuffle(rotIds.filter(function (id) { return specials.indexOf(id) < 0; }));

    // decoys and blocks on non-path cells
    var free = [];
    for (var fi = 0; fi < cells.length; fi++) if (cells[fi].kind === 'empty') free.push(fi);
    shuffle(free);
    var decoyCount = Math.round(free.length * f.decoy * 0.5);
    var decoys = [];
    var shapes = [5, 10, 3, 6, 12, 9, 7, 11, 13, 14];
    for (var dc = 0; dc < decoyCount && free.length; dc++) {
      var did = free.pop();
      cells[did].kind = 'conduit'; cells[did].mask = shapes[Math.floor(rng() * shapes.length)]; cells[did].decoy = true;
      decoys.push(did);
    }
    if (f.seal) { var ds2 = shuffle(decoys.slice()); for (var sN = 0; sN < 2 && ds2.length; sN++) cells[ds2.pop()].locked = true; }
    if (f.unstable) { var us = shuffle(decoys.filter(function (id) { return !cells[id].locked; })); for (var uN = 0; uN < 2 && us.length; uN++) cells[us.pop()].unstable = true; }
    for (var bl = 0; bl < f.blocks && free.length; bl++) { var blid = free.pop(); cells[blid].kind = 'block'; }

    // supply parts: missing pieces from solution paths are not removed, so supply is for bonus routing & filters
    var supplyPool = ['straight', 'elbow', 'elbow', 'tee'];
    if (f.prism || n >= 3) supplyPool.push('prism');
    if (f.cap) supplyPool.push('cap');
    if (f.mirror) supplyPool.push('mirror');

    // pulse budget: minimal rotations needed (approx) + slack
    var need = 0;
    var minRots = 0;
    rotIds.forEach(function (id) { var c = cells[id]; var cur = c.kind === "mirror" ? c.orient : c.mask; var k = 0; while (cur !== solution[id] && k < 4) { cur = rotMask(cur, 1); k++; } minRots += k; });
    var budget = minRots + 6 + Math.floor(minRots * 0.25) - Math.min(3, Math.floor(n / 6));
    return {
      cells: cells, sources: sources, receivers: recvCells.map(function (c) { return idx(c.x, c.y); }),
      budget: budget, supplyPool: supplyPool, features: f, solution: solution, rotIds: rotIds
    };
  }

  // ------------------------------------------------------------------ beam simulation
  // cells: array; returns charged receivers, segments for drawing, prism splits
  function simulate(cells, sources, relics) {
    relics = relics || {};
    var segs = [];
    var recvPower = {};
    var litCells = {};
    var visited = {};
    var queue = [];
    var splits = 0;
    sources.forEach(function (s) {
      var id = idx(s.x, s.y);
      var m = cells[id].mask;
      litCells[id] = true;
      for (var d = 0; d < 4; d++) {
        if (!(m & (1 << d))) continue;
        segs.push({ x1: s.x, y1: s.y, x2: s.x - DX[d] * 0.55, y2: s.y - DY[d] * 0.55, p: 1, src: true });
        queue.push({ x: s.x, y: s.y, d: d, p: 1, fromSrc: true });
      }
    });
    var guard = 0;
    while (queue.length && guard++ < 3000) {
      var b = queue.shift();
      var nx = b.x + DX[b.d], ny = b.y + DY[b.d];
      if (!inside(nx, ny)) { segs.push({ x1: b.x, y1: b.y, x2: b.x + DX[b.d] * 0.5, y2: b.y + DY[b.d] * 0.5, p: b.p, leak: true }); continue; }
      var nid = idx(nx, ny);
      var c = cells[nid];
      var entry = (b.d + 2) % 4;
      segs.push({ x1: b.x, y1: b.y, x2: nx, y2: ny, p: b.p });
      if (c.kind === 'block' || c.kind === 'empty' || c.kind === 'source') { segs[segs.length - 1].stop = true; continue; }
      if (c.kind === 'recv') { recvPower[nid] = (recvPower[nid] || 0) + b.p; litCells[nid] = true; continue; }
      var key = nid + ':' + entry + ':' + Math.min(b.p, 6);
      if (visited[key]) continue;
      visited[key] = true;
      litCells[nid] = true;
      var p = b.p;
      if (c.kind === 'prism') {
        splits++;
        var outs = [b.d, (b.d + 1) % 4, (b.d + 3) % 4];
        var pp = Math.max(1, p - 1 + (relics.refractor ? Math.min(1, relics.refractor) : 0));
        if (relics.refractor >= 2) pp = p;
        outs.forEach(function (od) { queue.push({ x: nx, y: ny, d: od, p: od === b.d ? p : pp }); });
        continue;
      }
      if (c.kind === 'mirror') {
        var om = c.orient;
        if (!(om & (1 << entry))) { continue; }
        var outd = -1;
        for (var q = 0; q < 4; q++) if ((om & (1 << q)) && q !== entry) outd = q;
        if (outd >= 0) queue.push({ x: nx, y: ny, d: outd, p: p + (relics.mirror || 0) });
        continue;
      }
      if (!(c.mask & (1 << entry))) continue;
      if (c.kind === 'filter' && p < 2) continue;
      if (c.kind === 'cap') p = p + 1 + (relics.capacitor || 0);
      for (var e = 0; e < 4; e++) {
        if (!(c.mask & (1 << e)) || e === entry) continue;
        queue.push({ x: nx, y: ny, d: e, p: p });
      }
    }
    var charged = Object.keys(recvPower).length;
    return { charged: charged, recvPower: recvPower, segs: segs, litCells: litCells, splits: splits };
  }

  function traceNow() {
    S.beam = simulate(S.grid.cells, S.grid.sources, S.relics);
    S.grid.cells.forEach(function (c, i) { if (c.kind === 'recv') c.charged = !!S.beam.recvPower[i]; });
    return S.beam;
  }

  // ------------------------------------------------------------------ scoring
  function chainMult(chain) {
    var step = 0.5 * (1 + 0.5 * relic('overclock'));
    return Math.round((1 + step * Math.max(0, chain - 1)) * 100) / 100;
  }
  function shardMult() { return (1 + 0.4 * relic('extractor')) * (1 + 0.2 * (profile.up.yield || 0)); }

  function snapshot() {
    S.history = JSON.stringify({
      cells: S.grid.cells, supply: S.supply, pulsesLeft: S.pulsesLeft, chain: S.chain, score: S.score, stageScore: S.stageScore,
      pulseCount: S.pulseCount, sealsReleased: S.sealsReleased, bestChain: S.bestChain, recvTotal: S.recvTotal
    });
  }

  function firePulse() {
    var res = traceNow();
    S.pulseCount++;
    var ids = Object.keys(res.recvPower);
    var gain = 0;
    if (ids.length) {
      S.chain++;
      var mult = chainMult(S.chain);
      var base = 0;
      ids.forEach(function (id) { base += 100 * res.recvPower[id]; });
      if (ids.length > 1) base *= 1 + (0.5 + 0.6 * relic('cascade')) * (ids.length - 1) / Math.max(1, ids.length - 1) * (ids.length - 1);
      if (ids.length === S.grid.receivers.length && ids.length > 1) base *= relic('sync') ? 2 + 0.5 * (relic('sync') - 1) : 1.5;
      gain = Math.round(base * mult);
      if (relic('lastpulse') && S.pulsesLeft <= 3) gain *= 2;
      S.bestChain = Math.max(S.bestChain, Math.round(mult * 100) / 100);
      S.recvTotal += ids.length;
      if (!S.sealsReleased) {
        S.sealsReleased = true;
        S.grid.cells.forEach(function (c) { if (c.locked) { c.locked = false; c.justUnlocked = 1; } });
      }
      ids.forEach(function (id) { spawnRing(Number(id), frame().beam); });
      spawnFloat(Number(ids[0]), '+' + gain, '#F0D58C');
      if (ids.length === S.grid.receivers.length && ids.length > 1) banner(t('sync') + ' ×' + (relic('sync') ? 2 : 1.5));
      else if (S.chain >= 2) banner(t('chain') + ' ×' + mult);
      if (S.chain >= 2) Audio.chain(S.chain); else Audio.clear(ids.length);
      if (ids.length >= 2 && SDK && SDK.happyTime) SDK.happyTime();
    } else {
      S.chain = 0;
      Audio.rotate();
    }
    S.score += gain; S.stageScore += gain; S.lastGain = gain;
    // unstable conduits shift
    var period = relic('stabilizer') ? 6 : 3;
    if (S.grid.features.unstable && S.pulseCount % period === 0) {
      var shifted = false;
      S.grid.cells.forEach(function (c) { if (c.unstable && c.kind !== 'recv') { c.mask = rotMask(c.mask, 1); c.spin = 1; shifted = true; } });
      if (shifted) { Audio.crack(); traceNow(); }
    }
    updateHud();
  }

  function spendPulse() {
    S.pulsesLeft--;
    profile.firstAction = true;
    firePulse();
    saveProfile();
    checkGridState();
  }

  function checkGridState() {
    if (S.cleared || S.over) return;
    var all = S.grid.receivers.every(function (id) { return S.grid.cells[id].charged; });
    if (all) { onGridCleared(); return; }
    if (S.pulsesLeft <= 0) { onBudgetOut(); }
  }

  // ------------------------------------------------------------------ actions
  function canAct() { return S && !S.over && !S.cleared && !overlayOpen() && S.pulsesLeft > 0; }
  function overlayOpen() { return ['ov-draft', 'ov-stuck', 'ov-summary', 'ov-workshop'].some(function (id) { return !$(id).classList.contains('hidden'); }); }

  function rotateCell(x, y) {
    if (!canAct()) return false;
    var c = S.grid.cells[idx(x, y)];
    if (!c) return false;
    if (c.kind === 'empty' || c.kind === 'block' || c.kind === 'recv' || c.kind === 'source') {
      if (c.kind === 'empty' && S.selected >= 0) return placePart(x, y);
      Audio.invalid(); return false;
    }
    if (c.kind === 'prism') { Audio.invalid(); toast(t('noRotate')); return false; }
    if (c.locked) { Audio.invalid(); toast(t('lockedMsg')); shake(x, y); return false; }
    snapshot();
    if (c.kind === 'mirror') c.orient = rotMask(c.orient, 1); else c.mask = rotMask(c.mask, 1);
    c.spin = 1;
    spendPulse();
    startGameplay();
    return true;
  }

  function placePart(x, y) {
    if (!canAct() || S.selected < 0) return false;
    var c = S.grid.cells[idx(x, y)];
    if (c.kind !== 'empty') { Audio.invalid(); toast(t('occupied')); return false; }
    var part = S.supply[S.selected];
    if (!part) return false;
    snapshot();
    c.kind = part.kind; c.mask = part.mask; c.orient = part.orient || part.mask; c.placed = true;
    S.supply[S.selected] = null;
    S.selected = -1;
    refillSupply();
    Audio.place();
    spawnSnap(x, y);
    spendPulse();
    renderTray();
    updateHint();
    startGameplay();
    return true;
  }

  function makeSupplyPart(rng) {
    var pool = S.grid.supplyPool;
    var kind = pool[Math.floor(rng() * pool.length)];
    var p = { kind: 'conduit', mask: 10, orient: 0 };
    var r = Math.floor(rng() * 4);
    if (kind === 'straight') p.mask = rotMask(10, r % 2);
    else if (kind === 'elbow') p.mask = rotMask(3, r);
    else if (kind === 'tee') p.mask = rotMask(7, r);
    else if (kind === 'prism') { p.kind = 'prism'; p.mask = 15; }
    else if (kind === 'cap') { p.kind = 'cap'; p.mask = rotMask(10, r % 2); }
    else if (kind === 'mirror') { p.kind = 'mirror'; p.mask = rotMask(3, r); p.orient = p.mask; }
    return p;
  }
  function refillSupply() {
    S.supplySize = 3 + (relic('supply') ? 1 : 0);
    while (S.supply.length < S.supplySize) S.supply.push(null);
    for (var i = 0; i < S.supplySize; i++) if (!S.supply[i]) S.supply[i] = makeSupplyPart(S.supplyRng);
  }
  function selectSupply(i) {
    if (!canAct()) return;
    if (!S.supply[i]) return;
    if (S.selected === i) {
      // rotate the supply part for free
      var p = S.supply[i];
      if (p.kind === 'prism') { S.selected = -1; }
      else { if (p.kind === 'mirror') p.orient = rotMask(p.orient, 1); else p.mask = rotMask(p.mask, 1); Audio.rotate(); }
    } else { S.selected = i; Audio.select(); }
    renderTray(); updateHint();
  }

  // ------------------------------------------------------------------ stage flow
  function stageSeed(mode, n) {
    if (mode === 'daily') return hashStr('prismline-daily-' + todayKey() + '-' + n);
    if (mode === 'endless') return hashStr('prismline-endless-' + runNonce + '-' + n);
    return hashStr('prismline-campaign-' + n);
  }
  var runNonce = 1;

  function setupStage(n) {
    S.stage = n;
    S.grid = generateGrid(stageSeed(S.mode, n), n, S.mode);
    S.supplyRng = mulberry32(stageSeed(S.mode, n) ^ 0x51f15e);
    S.supply = []; S.selected = -1;
    S.pulsesMax = S.grid.budget + (profile.up.reserve || 0) + 3 * relic('flywheel');
    S.pulsesLeft = S.pulsesMax;
    S.chain = 0; S.stageScore = 0; S.cleared = false; S.revived = false; S.pulseCount = 0;
    S.sealsReleased = !S.grid.cells.some(function (c) { return c.locked; });
    S.history = null;
    refillSupply();
    traceNow();
    effects.length = 0; floats.length = 0; bannerQueue.length = 0;
    var f = S.grid.features;
    var intro = t(S.mode === 'campaign' ? 'stageIntro' : 'gridIntro', { n: n });
    banner(intro);
    var mech = null;
    if (n === 3) mech = 'mechPrism'; else if (n === 4) mech = 'mechCap'; else if (n === 5) mech = 'mechSeal';
    else if (n === 6) mech = 'mechMirror'; else if (n === 7) mech = 'mechFilter'; else if (n === 8) mech = 'mechUnstable'; else if (n === 9) mech = 'mechDual';
    if (mech && S.mode !== 'daily') setTimeout(function () { banner(t(mech)); }, 1500);
    if (S.mode === 'campaign') { profile.campaignStage = Math.max(profile.campaignStage, 1); }
    renderTray(); updateHud(); updateHint();
  }

  function onGridCleared() {
    S.cleared = true;
    var bonus = 150 * S.stage + 25 * S.pulsesLeft;
    S.score += bonus; S.stageScore += bonus;
    S.runShards += Math.round((6 + S.stage * 2 + Math.floor(S.pulsesLeft / 2)) * shardMult());
    banner(t('gridOnline') + '  +' + bonus);
    Audio.stageClear();
    if (SDK && SDK.happyTime) SDK.happyTime();
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    updateHud();
    setTimeout(function () {
      if (S.mode === 'campaign' && S.stage >= CAMPAIGN_STAGES) { S.won = true; endRun('campaign'); return; }
      if (S.mode === 'daily' && S.stage >= DAILY_GRIDS) { endRun('daily'); return; }
      openDraft();
    }, 1100);
  }

  function onBudgetOut() {
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    if (!S.revived) {
      $('stuck-kicker').textContent = t('budgetOut'); $('stuck-title').textContent = t('reactorOffline');
      $('stuck-text').textContent = t('reviveText'); $('btn-revive').textContent = t('revive'); $('btn-end-run').textContent = t('endRun');
      show('ov-stuck');
      Audio.overload();
    } else endRun('out');
  }
  function doRevive() {
    S.revived = true;
    S.pulsesLeft += 6;
    hide('ov-stuck');
    toast(t('revived')); Audio.reward();
    updateHud(); startGameplay();
  }

  // ------------------------------------------------------------------ draft
  function rollDraft() {
    var pool = RELICS.filter(function (r) { return (S.relics[r.id] || 0) < r.max; });
    var rng = Math.random;
    var offer = [];
    while (offer.length < 3 && pool.length) { var i = Math.floor(rng() * pool.length); offer.push(pool.splice(i, 1)[0]); }
    S.draftOffer = offer;
  }
  function openDraft() {
    rollDraft();
    if (!S.draftOffer.length) { nextStage(); return; }
    $('draft-kicker').textContent = t(S.mode === 'campaign' ? 'stageCleared' : 'gridCleared', { n: S.stage });
    $('draft-title').textContent = t('chooseRelic');
    $('btn-reroll').textContent = t('reroll'); $('btn-reroll').disabled = false;
    $('btn-skip-draft').textContent = t('skip');
    renderDraft();
    show('ov-draft');
    Audio.draft();
  }
  function renderDraft() {
    var box = $('draft-cards'); box.innerHTML = '';
    S.draftOffer.forEach(function (r) {
      var b = document.createElement('button');
      b.className = 'draft-card'; b.type = 'button';
      var lv = S.relics[r.id] || 0;
      b.innerHTML = '<span class="dc-ico">' + r.ico + '</span><span class="dc-name"></span><span class="dc-desc"></span><span class="dc-lvl"></span>';
      b.querySelector('.dc-name').textContent = r[lang][0];
      b.querySelector('.dc-desc').textContent = r[lang][1];
      b.querySelector('.dc-lvl').textContent = t('lvl') + ' ' + lv + ' → ' + (lv + 1) + ' / ' + r.max;
      b.addEventListener('click', function () { pickRelic(r.id); });
      box.appendChild(b);
    });
  }
  function pickRelic(id) {
    S.relics[id] = (S.relics[id] || 0) + 1;
    hide('ov-draft');
    Audio.select();
    nextStage();
  }
  function nextStage() { proceedWithInterstitial('stage_end', function () { setupStage(S.stage + 1); startGameplay(); }); }

  // ------------------------------------------------------------------ run lifecycle
  function startRun(mode, stage) {
    runNonce = Math.floor(Math.random() * 1e9);
    S = newRunState(mode);
    hideAll();
    document.querySelectorAll('.mode-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === mode); });
    S.freeUndo = profile.up.salvage || 0;
    if (profile.up.kit) S.relics.refractor = 1;
    var n = 1;
    if (mode === 'campaign' && stage) n = stage;
    setupStage(n);
  }

  function endRun(reason) {
    if (S.over) return;
    S.over = true;
    hide('ov-stuck');
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    var shards = S.runShards + Math.floor(S.score / 400);
    S.summaryShards = shards; S.summaryDoubled = false;
    profile.shards += shards;
    if (S.mode === 'endless') profile.bestEndless = Math.max(profile.bestEndless, S.score);
    if (S.mode === 'campaign') {
      profile.bestCampaign = Math.max(profile.bestCampaign, S.score);
      if (reason === 'campaign') profile.campaignStage = 1;
    }
    if (S.mode === 'daily') { var dk = todayKey(); profile.dailyBest[dk] = Math.max(profile.dailyBest[dk] || 0, S.score); }
    saveProfile();
    $('sum-kicker').textContent = reason === 'daily' ? t('dailyDone') : reason === 'campaign' ? t('campaignComplete') : t('runComplete');
    $('sum-title').textContent = t('report');
    $('lbl-sum-score').textContent = t('score'); $('lbl-sum-stage').textContent = S.mode === 'campaign' ? t('stage') : t('grid');
    $('lbl-sum-recv').textContent = t('receivers'); $('lbl-sum-chain').textContent = t('bestChain');
    $('sum-score').textContent = S.score; $('sum-stage').textContent = S.stage; $('sum-recv').textContent = S.recvTotal; $('sum-chain').textContent = '×' + S.bestChain;
    $('lbl-sum-shards').textContent = t('shards'); $('sum-shards').textContent = '+' + shards;
    $('btn-double').textContent = t('doubleShards'); $('btn-double').disabled = shards <= 0;
    $('btn-again').textContent = t('again'); $('btn-sum-workshop').textContent = t('workshop');
    show('ov-summary');
    Audio.gameOver();
    proceedWithInterstitial('run_end', function () {});
  }

  function proceedWithInterstitial(placement, nextFn) {
    if (SDK && SDK.showInterstitial) SDK.showInterstitial(placement, { minGapMs: INTERSTITIAL_COOLDOWN_MS }).then(nextFn, nextFn);
    else nextFn();
  }
  function runRewarded(placement, onSuccess) {
    if (!SDK || !SDK.showRewarded) { onSuccess(); return; }
    SDK.showRewarded(placement).then(function (res) {
      if (res && res.rewarded) onSuccess(); else toast(t('adSkipped'));
    }, function () { toast(t('adSkipped')); });
  }
  function startGameplay() {
    S.gameplayStarted = true;
    if (SDK && SDK.gameplayStart) SDK.gameplayStart();
  }

  // ------------------------------------------------------------------ tools
  function doUndo() {
    if (!S.history || S.cleared || S.over) { toast(t('cantUndo')); Audio.invalid(); return; }
    if (overlayOpen() && $('ov-stuck').classList.contains('hidden')) return;
    var apply = function () {
      var h = JSON.parse(S.history);
      S.grid.cells = h.cells; S.supply = h.supply; S.pulsesLeft = Math.max(1, h.pulsesLeft); S.chain = h.chain; S.score = h.score;
      S.stageScore = h.stageScore; S.pulseCount = h.pulseCount; S.sealsReleased = h.sealsReleased; S.bestChain = h.bestChain; S.recvTotal = h.recvTotal;
      S.history = null; S.selected = -1;
      hide('ov-stuck');
      traceNow();
      renderTray(); updateHud(); toast(t('undoDone')); Audio.reward(); startGameplay();
    };
    if (S.freeUndo > 0) { S.freeUndo--; apply(); updateHud(); return; }
    runRewarded('tactical_undo', apply);
  }
  function doSwap() {
    if (!canAct()) return;
    runRewarded('supply_swap', function () {
      snapshot();
      for (var i = 0; i < S.supply.length; i++) S.supply[i] = null;
      refillSupply(); S.selected = -1;
      renderTray(); toast(t('swapDone')); Audio.reward();
    });
  }

  // ------------------------------------------------------------------ persistence
  function saveProfile() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(profile)); } catch (e) {}
    if (SDK && SDK.saveData) { try { SDK.saveData(profile, SAVE_KEY); } catch (e) {} }
  }

  // ------------------------------------------------------------------ DOM helpers
  function $(id) { return document.getElementById(id); }
  function show(id) { $(id).classList.remove('hidden'); }
  function hide(id) { $(id).classList.add('hidden'); }
  function hideAll() { ['ov-draft', 'ov-stuck', 'ov-summary', 'ov-workshop'].forEach(hide); }
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }
  var bannerQueue = [];
  function banner(text) { bannerQueue.push({ text: text, life: 1.6 }); }

  function applyI18n() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelector('.brand-text h1').textContent = t('title');
    $('ui-sub').textContent = t('sub');
    $('mode-campaign').textContent = t('campaign'); $('mode-endless').textContent = t('endless'); $('mode-daily').textContent = t('daily');
    $('lbl-score').textContent = t('score'); $('lbl-target').textContent = t('target'); $('lbl-pulses').textContent = t('pulses'); $('lbl-chain').textContent = t('chain');
    $('lbl-supply').textContent = t('supply'); $('lbl-supply-note').textContent = t('supplyNote');
    $('lbl-undo').textContent = t('undo'); $('lbl-swap').textContent = t('swap');
    document.querySelector('#btn-swap .ad-tag').textContent = t('ad');
    var lb = $('btn-lang');
    if (CN_ONLY) lb.hidden = true; else lb.textContent = t('langBtn');
    document.title = lang === 'zh' ? '棱镜回路：战术导流' : 'Prismline: Conduit Protocol';
    updateHud(); updateHint(); renderTray();
    if (!$('ov-workshop').classList.contains('hidden')) renderWorkshop();
    if (!$('ov-draft').classList.contains('hidden')) { $('draft-title').textContent = t('chooseRelic'); $('btn-reroll').textContent = t('reroll'); $('btn-skip-draft').textContent = t('skip'); renderDraft(); }
  }
  function updateHint() {
    var h = $('hint');
    h.textContent = S && S.selected >= 0 ? t('hintPlace') : t('hint');
    h.classList.toggle('gone', !!(profile.firstAction && S && S.stage > 1));
  }
  function updateHud() {
    if (!S) return;
    $('lbl-stage').textContent = S.mode === 'campaign' ? t('stage') : S.mode === 'daily' ? t('day') : t('grid');
    $('val-stage').textContent = S.stage;
    $('val-score').textContent = S.score;
    var charged = S.grid ? S.grid.receivers.filter(function (id) { return S.grid.cells[id].charged; }).length : 0;
    var total = S.grid ? S.grid.receivers.length : 0;
    $('val-target').textContent = charged + ' / ' + total;
    $('goal-bar').style.width = (total ? (charged / total) * 100 : 0) + '%';
    $('val-pulses').textContent = S.pulsesLeft;
    $('val-pulses').classList.toggle('low', S.pulsesLeft <= 3);
    $('val-chain').textContent = '×' + (S.chain > 0 ? chainMult(S.chain) : 1);
    $('val-shards-top').textContent = profile.shards;
    $('sub-undo').textContent = S.freeUndo > 0 ? t('free') + ' ×' + S.freeUndo : t('ad');
    var mOn = $('btn-mute').querySelector('.snd-on'), mOff = $('btn-mute').querySelector('.snd-off'); if (mOn && mOff) { if (profile.muted) { mOn.setAttribute('hidden', ''); mOff.removeAttribute('hidden'); } else { mOff.setAttribute('hidden', ''); mOn.removeAttribute('hidden'); } }
  }

  // ------------------------------------------------------------------ tray
  function renderTray() {
    var tray = $('tray');
    if (!S) return;
    if (tray.children.length !== S.supplySize) {
      tray.innerHTML = '';
      for (var i = 0; i < S.supplySize; i++) {
        var slot = document.createElement('div');
        slot.className = 'tray-slot'; slot.dataset.slot = i;
        var cv = document.createElement('canvas'); slot.appendChild(cv);
        tray.appendChild(slot);
      }
    }
    for (var j = 0; j < S.supplySize; j++) {
      var sl = tray.children[j];
      sl.classList.toggle('selected', S.selected === j);
      sl.classList.toggle('empty', !S.supply[j]);
      drawPartCanvas(sl.querySelector('canvas'), S.supply[j]);
    }
  }
  function drawPartCanvas(cv, part) {
    var r = cv.getBoundingClientRect();
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    var w = Math.max(10, r.width), h = Math.max(10, r.height);
    cv.width = w * dpr; cv.height = h * dpr;
    var c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    if (!part) return;
    var s = Math.min(w, h) * 0.78;
    drawCellContent(c, { kind: part.kind, mask: part.mask, orient: part.orient, locked: false }, w / 2, h / 2, s, false, 0);
  }

  // ------------------------------------------------------------------ rendering
  var canvas, ctx, W = 0, H = 0, DPR = 1, size = 40, ox = 0, oy = 0, leftPad = 0;
  var effects = [], floats = [];
  function frame() { return FRAMES.filter(function (f) { return f.id === profile.frame; })[0] || FRAMES[0]; }
  function resize() {
    var wrap = $('board-wrap');
    var r = wrap.getBoundingClientRect();
    DPR = Math.min(2.5, global.devicePixelRatio || 1);
    W = Math.max(100, r.width); H = Math.max(100, r.height);
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var padB = 30;
    var s1 = (W - 16) / (COLS + 0.75);
    var s2 = (H - padB - 12) / ROWS;
    size = Math.floor(Math.min(s1, s2));
    leftPad = size * 0.75;
    ox = (W - (COLS * size + leftPad)) / 2 + leftPad;
    oy = (H - padB - ROWS * size) / 2 + 4;
    renderTray();
  }
  function cellCenter(x, y) { return { x: ox + x * size + size / 2, y: oy + y * size + size / 2 }; }
  function pxToCell(px, py) {
    var x = Math.floor((px - ox) / size), y = Math.floor((py - oy) / size);
    return inside(x, y) ? { x: x, y: y } : null;
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r + amt))); g = Math.max(0, Math.min(255, Math.round(g + amt))); b = Math.max(0, Math.min(255, Math.round(b + amt)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  // draw a cell's content centered at (cx, cy) with cell size s
  function drawCellContent(c, cell, cx, cy, s, lit, time) {
    var F = frame();
    var half = s / 2;
    var tube = s * 0.24;
    function arm(d, color, width) {
      c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'butt';
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + DX[d] * half, cy + DY[d] * half); c.stroke();
    }
    if (cell.kind === 'block') {
      c.fillStyle = '#1b2230'; roundRect(c, cx - half * 0.78, cy - half * 0.78, s * 0.78, s * 0.78, s * 0.08); c.fill();
      c.strokeStyle = '#39445a'; c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = '#2a3447'; c.lineWidth = 2;
      for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(cx - half * 0.6, cy + k * s * 0.22 + s * 0.12); c.lineTo(cx + half * 0.6, cy + k * s * 0.22 - s * 0.12); c.stroke(); }
      return;
    }
    if (cell.kind === 'recv') {
      var rr = s * 0.32;
      c.save();
      if (cell.charged) { c.shadowColor = F.beam; c.shadowBlur = s * 0.45; }
      c.translate(cx, cy); c.rotate(Math.PI / 4);
      c.fillStyle = cell.charged ? F.beam : '#1a2231';
      c.fillRect(-rr, -rr, rr * 2, rr * 2);
      c.lineWidth = Math.max(2, s * 0.06); c.strokeStyle = cell.charged ? '#ffffff' : F.brass;
      c.strokeRect(-rr, -rr, rr * 2, rr * 2);
      c.restore();
      c.save(); c.translate(cx, cy);
      c.strokeStyle = cell.charged ? '#ffffff' : F.brassHi; c.lineWidth = Math.max(1.5, s * 0.04);
      c.beginPath(); c.arc(0, 0, rr * 0.55, 0, Math.PI * 2); c.stroke();
      if (cell.charged) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, rr * 0.25, 0, Math.PI * 2); c.fill(); }
      c.restore();
      return;
    }
    if (cell.kind === 'source') {
      drawSource(c, cx, cy, s, time);
      // conduits leaving source
      var m0 = cell.mask;
      for (var d0 = 0; d0 < 4; d0++) if (m0 & (1 << d0)) { arm(d0, shade(F.brass, -50), tube * 1.25); }
      for (var d1 = 0; d1 < 4; d1++) if (m0 & (1 << d1)) { arm(d1, F.brass, tube); }
      return;
    }
    if (cell.kind === 'prism') {
      var pr = s * 0.36;
      c.save();
      c.translate(cx, cy);
      if (lit) { c.shadowColor = F.beam; c.shadowBlur = s * 0.35; }
      c.beginPath(); c.moveTo(0, -pr); c.lineTo(pr, 0); c.lineTo(0, pr); c.lineTo(-pr, 0); c.closePath();
      var grd = c.createLinearGradient(-pr, -pr, pr, pr);
      grd.addColorStop(0, lit ? '#e0fbff' : '#cfd8e6'); grd.addColorStop(0.5, lit ? F.beam : '#8fa3bf'); grd.addColorStop(1, lit ? '#fef3c7' : '#b9c4d6');
      c.fillStyle = grd; c.fill();
      c.shadowBlur = 0;
      c.lineWidth = Math.max(1.5, s * 0.045); c.strokeStyle = F.brassHi; c.stroke();
      c.restore();
      return;
    }
    var mask = cell.kind === 'mirror' ? cell.orient : cell.mask;
    if (cell.kind === 'mirror') {
      // diagonal mirror: a brass elbow plate with a reflective diagonal
      var open = [];
      for (var dm = 0; dm < 4; dm++) if (mask & (1 << dm)) open.push(dm);
      for (var a1 = 0; a1 < open.length; a1++) arm(open[a1], shade(F.brass, -55), tube * 1.3);
      for (var a2 = 0; a2 < open.length; a2++) arm(open[a2], shade(F.brass, -10), tube);
      if (open.length === 2) {
        var p1 = { x: cx + DX[open[0]] * half * 0.62, y: cy + DY[open[0]] * half * 0.62 };
        var p2 = { x: cx + DX[open[1]] * half * 0.62, y: cy + DY[open[1]] * half * 0.62 };
        // mirror line perpendicular to the bisector
        var mx1 = cx + DX[open[0]] * half * 0.7 + DX[open[1]] * half * 0.0, my1 = cy + DY[open[0]] * half * 0.7;
        var ax = cx + (DX[open[0]] + DX[open[1]]) * half * 0.62, ay = cy + (DY[open[0]] + DY[open[1]]) * half * 0.62;
        var bx = cx - (DX[open[0]] + DX[open[1]]) * half * 0.62, by = cy - (DY[open[0]] + DY[open[1]]) * half * 0.62;
        c.lineCap = 'round';
        c.strokeStyle = '#0b0f17'; c.lineWidth = tube * 1.1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
        c.strokeStyle = lit ? '#ffffff' : '#dbe7f5'; c.lineWidth = tube * 0.62; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
        c.strokeStyle = lit ? F.beam : '#8aa0bf'; c.lineWidth = tube * 0.22; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
      }
      return;
    }
    // conduit / cap / filter
    var ds = [];
    for (var d2 = 0; d2 < 4; d2++) if (mask & (1 << d2)) ds.push(d2);
    for (var b1 = 0; b1 < ds.length; b1++) arm(ds[b1], shade(F.brass, -60), tube * 1.32);
    for (var b2 = 0; b2 < ds.length; b2++) arm(ds[b2], lit ? shade(F.brass, 18) : F.brass, tube);
    for (var b3 = 0; b3 < ds.length; b3++) arm(ds[b3], lit ? F.brassHi : shade(F.brass, 40), tube * 0.28);
    // hub
    c.fillStyle = shade(F.brass, -60); c.beginPath(); c.arc(cx, cy, tube * 0.72, 0, Math.PI * 2); c.fill();
    c.fillStyle = lit ? F.brassHi : F.brass; c.beginPath(); c.arc(cx, cy, tube * 0.5, 0, Math.PI * 2); c.fill();
    if (cell.kind === 'cap') {
      c.fillStyle = lit ? F.beam : '#1d2a3a'; c.beginPath(); c.arc(cx, cy, tube * 0.95, 0, Math.PI * 2); c.fill();
      c.strokeStyle = F.brassHi; c.lineWidth = Math.max(1.5, s * 0.035); c.stroke();
      c.fillStyle = lit ? '#ffffff' : F.beam; c.fillRect(cx - tube * 0.12, cy - tube * 0.55, tube * 0.24, tube * 1.1); c.fillRect(cx - tube * 0.55, cy - tube * 0.12, tube * 1.1, tube * 0.24);
    }
    if (cell.kind === 'filter') {
      c.save(); c.translate(cx, cy);
      var horiz = (mask & 2) && (mask & 8);
      if (!horiz) c.rotate(Math.PI / 2);
      c.fillStyle = '#0d1220'; c.fillRect(-tube * 0.35, -tube * 1.1, tube * 0.7, tube * 2.2);
      c.strokeStyle = lit ? F.beam : '#a78bfa'; c.lineWidth = Math.max(1.5, s * 0.04); c.strokeRect(-tube * 0.35, -tube * 1.1, tube * 0.7, tube * 2.2);
      c.restore();
    }
    if (cell.locked) {
      c.fillStyle = 'rgba(244,63,94,.9)'; c.beginPath(); c.arc(cx, cy, tube * 0.8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.2, s * 0.03);
      c.strokeRect(cx - tube * 0.4, cy - tube * 0.1, tube * 0.8, tube * 0.6);
      c.beginPath(); c.arc(cx, cy - tube * 0.1, tube * 0.28, Math.PI, 0); c.stroke();
    }
    if (cell.unstable) {
      c.strokeStyle = '#fb923c'; c.lineWidth = Math.max(1.5, s * 0.035); c.setLineDash([s * 0.08, s * 0.06]);
      roundRect(c, cx - half * 0.86, cy - half * 0.86, s * 0.86, s * 0.86, s * 0.1); c.stroke();
      c.setLineDash([]);
    }
  }
  function drawSource(c, cx, cy, s, time) {
    var F = frame();
    var w = s * 0.62, h = s * 0.78;
    var x = cx - s * 0.5 - w + s * 0.1;
    var grd = c.createLinearGradient(x, cy, x + w, cy);
    grd.addColorStop(0, '#1a2130'); grd.addColorStop(1, shade(F.brass, -40));
    c.fillStyle = grd; roundRect(c, x, cy - h / 2, w, h, s * 0.1); c.fill();
    c.strokeStyle = F.brassHi; c.lineWidth = Math.max(1.5, s * 0.035); c.stroke();
    c.save();
    c.shadowColor = F.beam; c.shadowBlur = s * 0.4;
    c.fillStyle = F.beam; c.beginPath(); c.arc(x + w * 0.55, cy, s * 0.15 + Math.sin(time * 4) * s * 0.015, 0, Math.PI * 2); c.fill();
    c.restore();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + w * 0.55, cy, s * 0.06, 0, Math.PI * 2); c.fill();
  }

  function spawnRing(id, color) { effects.push({ type: 'ring', x: id % COLS, y: Math.floor(id / COLS), color: color, life: 0.7, max: 0.7 }); }
  function spawnSnap(x, y) { effects.push({ type: 'snap', x: x, y: y, life: 0.35, max: 0.35 }); }
  function shake(x, y) { effects.push({ type: 'shake', x: x, y: y, life: 0.3, max: 0.3 }); }
  function spawnFloat(id, text, color) { floats.push({ x: id % COLS, y: Math.floor(id / COLS), text: text, color: color, life: 1.2, max: 1.2 }); }

  var lastTs = 0, timeAcc = 0;
  function draw(ts) {
    var F = frame();
    ctx.clearRect(0, 0, W, H);
    if (!S || !S.grid) return;
    var time = ts / 1000;
    var cells = S.grid.cells;
    var lit = S.beam ? S.beam.litCells : {};
    // board plate
    var bx = ox - leftPad, by = oy - 6, bw = COLS * size + leftPad + 6, bh = ROWS * size + 12;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; roundRect(ctx, bx + 3, by + 5, bw, bh, 14); ctx.fill();
    var pg = ctx.createLinearGradient(0, by, 0, by + bh);
    pg.addColorStop(0, '#131926'); pg.addColorStop(1, '#0c1018');
    ctx.fillStyle = pg; roundRect(ctx, bx, by, bw, bh, 14); ctx.fill();
    ctx.strokeStyle = shade(F.brass, -70); ctx.lineWidth = 1.5; ctx.stroke();
    // sockets
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var cc = cellCenter(x, y);
      var cell = cells[idx(x, y)];
      ctx.fillStyle = F.plate; roundRect(ctx, cc.x - size * 0.46, cc.y - size * 0.46, size * 0.92, size * 0.92, size * 0.12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1; ctx.stroke();
      if (cell.kind === 'empty') {
        ctx.strokeStyle = S.selected >= 0 ? 'rgba(240,213,140,.55)' : 'rgba(255,255,255,.10)';
        ctx.setLineDash([size * 0.08, size * 0.07]);
        roundRect(ctx, cc.x - size * 0.34, cc.y - size * 0.34, size * 0.68, size * 0.68, size * 0.1); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.arc(cc.x, cc.y, size * 0.05, 0, Math.PI * 2); ctx.fill();
      }
    }
    // contents
    for (var y2 = 0; y2 < ROWS; y2++) for (var x2 = 0; x2 < COLS; x2++) {
      var c2 = cells[idx(x2, y2)];
      if (c2.kind === 'empty') continue;
      var p2 = cellCenter(x2, y2);
      var dxs = 0;
      var sh = effects.filter(function (e) { return e.type === 'shake' && e.x === x2 && e.y === y2; })[0];
      if (sh) dxs = Math.sin(sh.life * 60) * size * 0.06;
      drawCellContent(ctx, c2, p2.x + dxs, p2.y, size, !!lit[idx(x2, y2)], time);
    }
    // beams
    if (S.beam) {
      ctx.save();
      ctx.lineCap = 'round';
      var segs = S.beam.segs;
      for (var pass = 0; pass < 3; pass++) {
        for (var si = 0; si < segs.length; si++) {
          var sg = segs[si];
          var x1 = ox + sg.x1 * size + size / 2, y1 = oy + sg.y1 * size + size / 2;
          var x2p = ox + sg.x2 * size + size / 2, y2p = oy + sg.y2 * size + size / 2;
          var pw = Math.min(4, sg.p || 1);
          if (pass === 0) { ctx.strokeStyle = F.beam; ctx.globalAlpha = 0.18; ctx.lineWidth = size * (0.2 + pw * 0.04); ctx.shadowBlur = 0; }
          if (pass === 1) { ctx.strokeStyle = F.beam; ctx.globalAlpha = 0.85; ctx.lineWidth = size * (0.07 + pw * 0.02); ctx.shadowColor = F.beam; ctx.shadowBlur = size * 0.3; }
          if (pass === 2) { ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.95; ctx.lineWidth = size * (0.025 + pw * 0.008); ctx.shadowBlur = 0; }
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2p, y2p); ctx.stroke();
        }
      }
      // pulse dashes flowing along beams
      ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = size * 0.03;
      ctx.restore();
    }
    // effects
    for (var ei = effects.length - 1; ei >= 0; ei--) {
      var ef = effects[ei];
      var k = 1 - ef.life / ef.max;
      var pc = cellCenter(ef.x, ef.y);
      if (ef.type === 'ring') {
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = ef.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(pc.x, pc.y, size * (0.3 + k * 0.6), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      } else if (ef.type === 'snap') {
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = F.brassHi; ctx.lineWidth = 2;
        roundRect(ctx, pc.x - size * (0.3 + k * 0.25), pc.y - size * (0.3 + k * 0.25), size * (0.6 + k * 0.5), size * (0.6 + k * 0.5), 6); ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    for (var fi = 0; fi < floats.length; fi++) {
      var fl = floats[fi]; var kf = 1 - fl.life / fl.max;
      var pf = cellCenter(fl.x, fl.y);
      ctx.globalAlpha = Math.min(1, fl.life / fl.max * 1.6);
      ctx.font = '700 ' + Math.round(size * 0.42) + 'px ' + 'system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.6)';
      ctx.strokeText(fl.text, pf.x, pf.y - size * (0.3 + kf * 0.7));
      ctx.fillStyle = fl.color; ctx.fillText(fl.text, pf.x, pf.y - size * (0.3 + kf * 0.7));
      ctx.globalAlpha = 1;
    }
    if (bannerQueue.length) {
      var bn = bannerQueue[0];
      var kb = bn.life;
      ctx.globalAlpha = Math.min(1, kb * 2);
      var bfs = Math.round(Math.min(26, Math.max(17, size * 0.5)));
      ctx.font = '700 ' + bfs + 'px system-ui, "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      var maxTw = Math.min(W, ox + COLS * size + 6 - (ox - leftPad)) - 16;
      while (bfs > 11 && ctx.measureText(bn.text).width + 36 > maxTw) { bfs--; ctx.font = '700 ' + bfs + 'px system-ui, "Noto Sans SC", sans-serif'; }
      var tw = Math.min(maxTw, ctx.measureText(bn.text).width + 36);
      var cyy = oy + ROWS * size * 0.5;
      ctx.fillStyle = 'rgba(10,13,20,.86)'; roundRect(ctx, W / 2 - tw / 2, cyy - 24, tw, 48, 10); ctx.fill();
      ctx.strokeStyle = F.brass; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#F3E6C4'; ctx.fillText(bn.text, W / 2, cyy + 8);
      ctx.globalAlpha = 1;
    }
  }
  function tick(ts) {
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    for (var i = effects.length - 1; i >= 0; i--) { effects[i].life -= dt; if (effects[i].life <= 0) effects.splice(i, 1); }
    for (var j = floats.length - 1; j >= 0; j--) { floats[j].life -= dt; if (floats[j].life <= 0) floats.splice(j, 1); }
    if (bannerQueue.length) { bannerQueue[0].life -= dt; if (bannerQueue[0].life <= 0) bannerQueue.shift(); }
    draw(ts);
    global.requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------ workshop
  function renderWorkshop() {
    $('workshop-title').textContent = t('workshop');
    $('lbl-upgrades').textContent = t('upgrades'); $('lbl-frames').textContent = t('frames');
    $('val-shards').textContent = profile.shards;
    var ul = $('upgrade-list'); ul.innerHTML = '';
    UPGRADES.forEach(function (u) {
      var lv = profile.up[u.id] || 0;
      var item = document.createElement('div'); item.className = 'ws-item';
      var pips = ''; for (var i = 0; i < u.max; i++) pips += i < lv ? '◆' : '◇';
      item.innerHTML = '<div class="sw">' + u.ico + '</div><div class="txt"><strong></strong><small></small><small class="pips">' + pips + '</small></div>';
      item.querySelector('strong').textContent = u[lang][0];
      item.querySelector('small').textContent = u[lang][1];
      var btn = document.createElement('button'); btn.className = 'act'; btn.type = 'button';
      if (lv >= u.max) { btn.textContent = t('max'); btn.disabled = true; }
      else { btn.textContent = t('upgrade') + ' ◆' + u.costs[lv]; btn.classList.add('buy'); btn.addEventListener('click', function () {
        if (profile.shards < u.costs[lv]) { toast(t('notEnough')); Audio.invalid(); return; }
        profile.shards -= u.costs[lv]; profile.up[u.id] = lv + 1; saveProfile(); Audio.reward(); renderWorkshop(); updateHud();
      }); }
      item.appendChild(btn); ul.appendChild(item);
    });
    var fl = $('frame-list'); fl.innerHTML = '';
    FRAMES.forEach(function (f) {
      var owned = (profile.framesOwned || ['obsidian']).indexOf(f.id) >= 0;
      var item = document.createElement('div'); item.className = 'ws-item' + (profile.frame === f.id ? ' active' : '');
      item.innerHTML = '<div class="sw" style="background:' + f.plate + ';color:' + f.beam + '">◆</div><div class="txt"><strong></strong><small></small></div>';
      item.querySelector('strong').textContent = f[lang][0];
      item.querySelector('small').textContent = f[lang][1];
      var btn = document.createElement('button'); btn.className = 'act'; btn.type = 'button';
      if (profile.frame === f.id) { btn.textContent = t('equipped'); btn.classList.add('on'); }
      else if (owned) { btn.textContent = t('equip'); btn.addEventListener('click', function () { profile.frame = f.id; saveProfile(); Audio.select(); renderWorkshop(); }); }
      else { btn.textContent = '◆' + f.cost; btn.classList.add('buy'); btn.addEventListener('click', function () {
        if (profile.shards < f.cost) { toast(t('notEnough')); Audio.invalid(); return; }
        profile.shards -= f.cost; profile.framesOwned = (profile.framesOwned || ['obsidian']).concat([f.id]); profile.frame = f.id; saveProfile(); Audio.reward(); renderWorkshop(); updateHud();
      }); }
      item.appendChild(btn); fl.appendChild(item);
    });
  }
  function openWorkshop() { renderWorkshop(); show('ov-workshop'); Audio.click(); }

  // ------------------------------------------------------------------ input
  function bindEvents() {
    canvas = $('board'); ctx = canvas.getContext('2d');
    canvas.addEventListener('pointerdown', function (e) {
      Audio.unlock();
      var r = canvas.getBoundingClientRect();
      var cell = pxToCell(e.clientX - r.left, e.clientY - r.top);
      if (!cell) { if (S.selected >= 0) { S.selected = -1; renderTray(); updateHint(); } return; }
      var c = S.grid.cells[idx(cell.x, cell.y)];
      if (S.selected >= 0 && c.kind === 'empty') placePart(cell.x, cell.y);
      else rotateCell(cell.x, cell.y);
      e.preventDefault();
    });
    $('tray').addEventListener('pointerdown', function (e) {
      Audio.unlock();
      var slot = e.target.closest('.tray-slot');
      if (!slot) return;
      selectSupply(Number(slot.dataset.slot));
    });
    document.querySelectorAll('.mode-btn').forEach(function (b) {
      b.addEventListener('click', function () { Audio.click(); startRun(b.dataset.mode); });
    });
    $('btn-mute').addEventListener('click', function () { profile.muted = !profile.muted; Audio.setMuted(profile.muted); saveProfile(); updateHud(); });
    $('btn-restart').addEventListener('click', function () { Audio.click(); startRun(S.mode); });
    $('btn-lang').addEventListener('click', function () { lang = lang === 'en' ? 'zh' : 'en'; profile.lang = lang; saveProfile(); applyI18n(); });
    $('btn-workshop').addEventListener('click', openWorkshop);
    $('btn-close-workshop').addEventListener('click', function () { hide('ov-workshop'); Audio.click(); });
    $('btn-undo').addEventListener('click', function () { Audio.click(); doUndo(); });
    $('btn-swap').addEventListener('click', function () { Audio.click(); doSwap(); });
    $('btn-reroll').addEventListener('click', function () {
      runRewarded('draft_reroll', function () { rollDraft(); renderDraft(); toast(t('rerolled')); Audio.reward(); });
    });
    $('btn-skip-draft').addEventListener('click', function () { hide('ov-draft'); nextStage(); });
    $('btn-revive').addEventListener('click', function () { runRewarded('emergency_recharge', doRevive); });
    $('btn-end-run').addEventListener('click', function () { hide('ov-stuck'); endRun('out'); });
    $('btn-double').addEventListener('click', function () {
      if (S.summaryDoubled || S.summaryShards <= 0) return;
      runRewarded('double_shards', function () {
        S.summaryDoubled = true; profile.shards += S.summaryShards; S.summaryShards *= 2; saveProfile();
        $('sum-shards').textContent = '+' + S.summaryShards; $('btn-double').disabled = true; toast(t('doubled')); Audio.reward(); updateHud();
      });
    });
    $('btn-again').addEventListener('click', function () { startRun(S.mode); });
    $('btn-sum-workshop').addEventListener('click', function () { hide('ov-summary'); openWorkshop(); });
    global.addEventListener('resize', resize);
    if (global.ResizeObserver) { try { new ResizeObserver(resize).observe($('board-wrap')); } catch (e) {} }
    global.addEventListener('keydown', function (e) {
      if (e.key === 'z' || e.key === 'Z') doUndo();
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') selectSupply(Number(e.key) - 1);
      if (e.key === 'Escape') { S.selected = -1; renderTray(); updateHint(); }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) Audio.setPaused(true); else Audio.setPaused(false); });
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { global.addEventListener(ev, function () { Audio.unlock(); }, { passive: true }); });
  }

  // QA / promo interface
  global.Prismline = {
    get state() { return S; },
    get profile() { return profile; },
    cellCenter: function (x, y) { var p = cellCenter(x, y); var r = canvas.getBoundingClientRect(); return { x: p.x + r.left, y: p.y + r.top }; },
    rotate: rotateCell, place: placePart, selectSupply: selectSupply, startRun: startRun, setupStage: setupStage,
    simulate: simulate, openDraft: openDraft, budgetOut: onBudgetOut, endRun: endRun,
    solveHint: function () {
      // returns a rotatable cell whose rotation increases charged receivers, else any improving move
      var g = S.grid, best = null, bestScore = traceNow().charged;
      for (var i = 0; i < g.cells.length; i++) {
        var c = g.cells[i];
        if (c.kind === 'empty' || c.kind === 'block' || c.kind === 'recv' || c.kind === 'source' || c.kind === 'prism' || c.locked) continue;
        var prop = c.kind === 'mirror' ? 'orient' : 'mask';
        var orig = c[prop];
        for (var k = 1; k < 4; k++) {
          c[prop] = rotMask(orig, 1);
          var r = simulate(g.cells, g.sources, S.relics);
          var sc = r.charged * 10 + Object.keys(r.litCells).length * 0.1;
          if (sc > bestScore * 10 + Object.keys(S.beam.litCells).length * 0.1 + 0.001 || (best === null && k === 1)) {
            if (best === null || sc > best.sc) best = { x: i % COLS, y: Math.floor(i / COLS), k: k, sc: sc, charged: r.charged };
          }
        }
        c[prop] = orig;
      }
      return best;
    },
    setLang: function (l) { lang = l; applyI18n(); }
  };

  // ------------------------------------------------------------------ boot
  function boot() {
    bindEvents();
    resize();
    if (SDK) {
      SDK.onPause(function () { Audio.setPaused(true); });
      SDK.onResume(function () { Audio.setPaused(false); });
      SDK.onHostMute(function (m) { Audio.setHostMuted(m); });
      SDK.gameLoadingStart();
    }
    var initP = SDK ? SDK.init({ saveKey: SAVE_KEY }) : Promise.resolve();
    Promise.resolve(initP).then(function () { return SDK ? SDK.loadData(SAVE_KEY) : null; }).catch(function () { return null; }).then(function (saved) {
      if (!saved) { try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { saved = null; } }
      if (saved && typeof saved === 'object') {
        for (var k in saved) if (Object.prototype.hasOwnProperty.call(profile, k)) profile[k] = saved[k];
        if (saved.up) profile.up = Object.assign({ reserve: 0, salvage: 0, yield: 0, kit: 0 }, saved.up);
      }
      lang = CN_ONLY ? 'zh' : (profile.lang === 'zh' ? 'zh' : 'en');
      Audio.setMuted(profile.muted);
      startRun('campaign', 1);
      applyI18n();
      renderTray();
      resize();
      if (SDK && SDK.gameLoadingFinished) SDK.gameLoadingFinished();
      global.requestAnimationFrame(tick);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
