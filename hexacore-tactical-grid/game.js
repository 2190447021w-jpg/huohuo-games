/* HexaCore: Tactical Grid — hexagonal 3-axis block puzzle with roguelite drafts. Zero dependencies. */
(function (global) {
  'use strict';

  var SDK = global.HuohuoSDK || null;
  var Audio = global.HexAudio;
  var SAVE_KEY = 'hexacore_profile_v1';
  var INTERSTITIAL_COOLDOWN_MS = 75000;
  var RADIUS = 4;

  // ------------------------------------------------------------------ i18n
  var STR = {
    en: {
      sub: 'TACTICAL GRID', campaign: 'Campaign', endless: 'Endless', daily: 'Daily Grid',
      stage: 'STAGE', wave: 'WAVE', day: 'DAILY', score: 'SCORE', target: 'TARGET', chain: 'CHAIN', best: 'BEST',
      hold: 'HOLD', rotate: 'ROTATE', undo: 'UNDO', swap: 'SWAP', ad: '▶ AD', free: 'FREE',
      hint: 'Drag or tap to place · Tap piece or press R to rotate',
      holdHint: 'Tap a tray piece, then HOLD to store it',
      holdLocked: 'Hold slot locked — pick Reserve Bay in a draft or loadout',
      chooseModule: 'CHOOSE A TACTICAL MODULE', stageCleared: 'STAGE {n} CLEARED', waveCleared: 'WAVE {n} REACHED',
      reroll: '▶ Reroll Draft (Watch Ad)', rerolled: 'Draft rerolled', skip: 'Skip', lvl: 'LV',
      gridLocked: 'GRID LOCKED', noFit: 'NO MODULE FITS', purgeText: 'Emergency Purge clears the central cluster and refreshes your tray.',
      purge: '▶ Emergency Purge (Watch Ad)', endRun: 'End Run',
      runComplete: 'RUN COMPLETE', campaignComplete: 'CAMPAIGN COMPLETE', dailyDone: 'DAILY GRID COMPLETE', gridReport: 'GRID REPORT',
      lines: 'LINES', bestChain: 'BEST CHAIN', shards: 'CORE SHARDS', doubleShards: '▶ 2× Core Shards (Watch Ad)', doubled: 'Core Shards doubled',
      again: 'Play Again', arsenal: 'ARSENAL', chassis: 'BOARD CHASSIS', chips: 'STARTING LOADOUT CHIP', chipNote: '(1 active per run)',
      equip: 'EQUIP', equipped: 'EQUIPPED', none: 'None',
      adSkipped: 'Ad not completed — no reward granted', cantUndo: 'Nothing to undo', undoDone: 'Move undone', swapDone: 'Tray swapped',
      purged: 'Central cluster purged', overdrive: 'OVERDRIVE', overloadBonus: 'OVERLOAD DEFUSED', overloadBlast: 'OVERLOAD DETONATED',
      armorCracked: 'ARMOR CRACKED', relayPulse: 'RELAY PULSE', dailyBest: 'Today best', stageStart: 'STAGE {n}',
      mechCore: 'New: Multiplier Cores amplify lines', mechArmor: 'New: Armored hexes crack from adjacent clears',
      mechRelay: 'New: Relay nodes fire bonus pulses', mechVolatile: 'New: Volatile Overload — defuse before 0',
      notEnough: 'Not enough Core Shards', unlocked: 'Unlocked', langBtn: '中文', nextStage: 'Next'
    },
    zh: {
      sub: '战术棋局', campaign: '战役', endless: '无尽超载', daily: '每日棋局',
      stage: '关卡', wave: '波次', day: '每日', score: '得分', target: '目标', chain: '连锁', best: '最佳',
      hold: '暂存', rotate: '旋转', undo: '撤回', swap: '换牌', ad: '▶ 广告', free: '免费',
      hint: '拖动或点击放置 · 点击模块或按 R 旋转',
      holdHint: '先点选托盘模块，再点暂存位存放',
      holdLocked: '暂存位未解锁 — 在强化或装备中选择「备用舱」',
      chooseModule: '选择一个战术模块', stageCleared: '第 {n} 关完成', waveCleared: '到达第 {n} 波',
      reroll: '▶ 重随强化（观看广告）', rerolled: '已重新抽取强化', skip: '跳过', lvl: '等级',
      gridLocked: '棋盘锁死', noFit: '没有模块可以放置', purgeText: '紧急清除会清空中心区域并刷新托盘。',
      purge: '▶ 紧急清除（观看广告）', endRun: '结束本局',
      runComplete: '本局结束', campaignComplete: '战役通关', dailyDone: '每日棋局完成', gridReport: '战局报告',
      lines: '消除行数', bestChain: '最高连锁', shards: '核心碎片', doubleShards: '▶ 核心碎片 ×2（观看广告）', doubled: '核心碎片已翻倍',
      again: '再来一局', arsenal: '军械库', chassis: '棋盘机箱', chips: '初始装备芯片', chipNote: '（每局启用 1 个）',
      equip: '装备', equipped: '已装备', none: '无',
      adSkipped: '广告未完成 — 未发放奖励', cantUndo: '没有可撤回的步骤', undoDone: '已撤回一步', swapDone: '托盘已更换',
      purged: '中心区域已清除', overdrive: '超载连锁', overloadBonus: '过载已拆除', overloadBlast: '过载引爆',
      armorCracked: '装甲破裂', relayPulse: '中继脉冲', dailyBest: '今日最佳', stageStart: '第 {n} 关',
      mechCore: '新机制：倍率核心可放大经过的整行', mechArmor: '新机制：装甲格需相邻消除来击破',
      mechRelay: '新机制：中继节点会发射奖励脉冲', mechVolatile: '新机制：过载格 — 在倒数归零前清除',
      notEnough: '核心碎片不足', unlocked: '已解锁', langBtn: 'EN', nextStage: '下一关'
    }
  };
  var lang = 'en';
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
  var liveRng = Math.random;

  // ------------------------------------------------------------------ hex math (axial, pointy top)
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  var CELLS = [];
  var CELL_MAP = {};
  (function () {
    for (var q = -RADIUS; q <= RADIUS; q++) {
      for (var r = Math.max(-RADIUS, -q - RADIUS); r <= Math.min(RADIUS, -q + RADIUS); r++) {
        var c = { q: q, r: r, key: q + ',' + r };
        CELLS.push(c); CELL_MAP[c.key] = c;
      }
    }
  })();
  function key(q, r) { return q + ',' + r; }
  function inBoard(q, r) { return !!CELL_MAP[key(q, r)]; }
  function rotateCells(cells) { return cells.map(function (c) { return [-c[1], c[0] + c[1]]; }); }
  function normalize(cells) {
    var mq = Math.min.apply(null, cells.map(function (c) { return c[0]; }));
    var mr = Math.min.apply(null, cells.map(function (c) { return c[1]; }));
    return cells.map(function (c) { return [c[0] - mq, c[1] - mr]; });
  }

  // shape library: axial offsets
  var SHAPES = [
    { id: 'dot', w: 3, c: [[0, 0]] },
    { id: 'duo', w: 6, c: [[0, 0], [1, 0]] },
    { id: 'tri', w: 8, c: [[0, 0], [1, 0], [2, 0]] },
    { id: 'vee', w: 8, c: [[1, 0], [0, 0], [0, 1]] },
    { id: 'corner3', w: 5, c: [[1, -1], [0, 0], [1, 0]] },
    { id: 'quad', w: 4, c: [[0, 0], [1, 0], [2, 0], [3, 0]] },
    { id: 'arc', w: 5, c: [[1, -1], [0, 0], [1, 0], [1, 1]] },
    { id: 'rhomb', w: 5, c: [[0, 0], [1, 0], [0, 1], [1, 1]] },
    { id: 'zig', w: 4, c: [[0, 0], [1, 0], [1, 1], [2, 1]] },
    { id: 'fan', w: 4, c: [[0, 0], [1, 0], [0, 1], [-1, 1]] },
    { id: 'hook', w: 4, c: [[0, 0], [0, 1], [0, 2], [1, 0]] },
    { id: 'tri3', w: 3, c: [[0, 0], [1, 0], [0, 1]] }
  ];
  var PIECE_COLORS = ['#22D3EE', '#38BDF8', '#10B981', '#818CF8', '#2DD4BF', '#60A5FA'];

  // ------------------------------------------------------------------ upgrades & meta
  var UPGRADES = [
    { id: 'coreAmp', ico: '◈', max: 2, en: ['Core Amplifier', 'Multiplier cores gain +1 power (×2→×3)'], zh: ['核心增幅', '倍率核心威力 +1（×2→×3）'] },
    { id: 'chainSurge', ico: '⚡', max: 3, en: ['Chain Surge', '+35% score from Overdrive chain multipliers'], zh: ['连锁涌动', '超载连锁倍率带来的得分 +35%'] },
    { id: 'armorBreaker', ico: '⬡', max: 2, en: ['Armor Breaker', 'Every 3 line clears cracks 2 armored hexes'], zh: ['破甲装置', '每消除 3 次，击破 2 个装甲格'] },
    { id: 'reserveBay', ico: '▣', max: 1, en: ['Reserve Bay', 'Unlock a hold slot for one module'], zh: ['备用舱', '解锁一个可存放模块的暂存位'] },
    { id: 'wildcard', ico: '•', max: 3, en: ['Precision Wildcard', 'More single-hex micro modules in your tray'], zh: ['精准单元', '托盘中出现更多单格微型模块'] },
    { id: 'relayOver', ico: '✦', max: 2, en: ['Relay Overcharge', 'Relay pulses clear twice as many hexes'], zh: ['中继过载', '中继脉冲清除的格子数翻倍'] },
    { id: 'shardExtractor', ico: '◆', max: 3, en: ['Shard Extractor', '+40% Core Shards earned'], zh: ['碎片萃取', '获得的核心碎片 +40%'] },
    { id: 'wideSweep', ico: '◎', max: 2, en: ['Wide Sweep', '+25% score for every cleared line'], zh: ['广域扫荡', '每条消除线得分 +25%'] },
    { id: 'stabilizer', ico: '◷', max: 2, en: ['Field Stabilizer', 'Volatile Overload timers start +2 turns later'], zh: ['力场稳定', '过载格倒计时初始 +2 回合'] }
  ];
  var CHASSIS = [
    { id: 'obsidian', cost: 0, bg: '#0A0F1A', cell: '#131c2e', edge: '#26364f', accent: '#22D3EE', en: 'Obsidian Cyan', zh: '黑曜青' },
    { id: 'carbon', cost: 60, bg: '#0F0D0A', cell: '#1d1913', edge: '#3d3322', accent: '#F59E0B', en: 'Carbon Amber', zh: '碳纤琥珀' },
    { id: 'emerald', cost: 120, bg: '#07120E', cell: '#0f221b', edge: '#1f4436', accent: '#10B981', en: 'Emerald Circuit', zh: '翡翠回路' },
    { id: 'crimson', cost: 200, bg: '#120A0E', cell: '#23121a', edge: '#4a2230', accent: '#F43F5E', en: 'Crimson Reactor', zh: '绯红反应堆' },
    { id: 'titanium', cost: 300, bg: '#0D0F12', cell: '#1a1e24', edge: '#3a424d', accent: '#E2E8F0', en: 'Titanium Mono', zh: '钛银单色' }
  ];
  var CHIPS = [
    { id: 'none', cost: 0, en: ['No Chip', 'Standard loadout'], zh: ['无芯片', '标准配置'] },
    { id: 'reserve', cost: 50, en: ['Reserve Bay', 'Start with the hold slot unlocked'], zh: ['备用舱', '开局即解锁暂存位'] },
    { id: 'multiplier', cost: 80, en: ['Overclock', '+15% base score multiplier'], zh: ['超频', '基础得分倍率 +15%'] },
    { id: 'undo', cost: 70, en: ['Time Latch', 'One free undo every stage'], zh: ['时间锁', '每关一次免费撤回'] },
    { id: 'relay', cost: 110, en: ['Relay Boost', 'Relay pulses +1 hex'], zh: ['中继增强', '中继脉冲额外 +1 格'] },
    { id: 'magnet', cost: 90, en: ['Shard Magnet', '+25% Core Shards'], zh: ['碎片磁体', '核心碎片 +25%'] }
  ];

  var profile = {
    shards: 0, chassis: 'obsidian', ownedChassis: ['obsidian'], chip: 'none', ownedChips: ['none'],
    bestCampaign: 0, bestEndless: 0, dailyBest: {}, campaignStage: 1, lang: 'en', muted: false, firstPlaced: false
  };

  // ------------------------------------------------------------------ state
  var S = null;
  function newRunState(mode, stage) {
    return {
      mode: mode, stage: stage || 1, score: 0, stageScore: 0, target: 0,
      board: {}, tray: [null, null, null], hold: null, selected: -1,
      chainLevel: 0, chainMult: 1, bestChain: 1, linesTotal: 0, clearsCount: 0,
      upgrades: {}, movesLeft: 0, waveProgress: 0, waveTarget: 0,
      runShards: 0, stageShards: 0, history: null, freeUndo: 0, turn: 0,
      rng: Math.random, seedLabel: '', over: false, stuck: false, purgeUsed: false, continues: 0,
      placedOnce: false, hintActive: !profile.firstPlaced, startedAt: Date.now(), gameplayStarted: false,
      draftOpen: false, summaryShards: 0, summaryDoubled: false, pendingNext: null, campaignDone: false
    };
  }

  // ------------------------------------------------------------------ board helpers
  function makeCell() { return { fill: 0, color: 0, core: 0, armor: 0, relay: false, vol: 0, locked: false }; }
  function emptyBoard() { var b = {}; CELLS.forEach(function (c) { b[c.key] = makeCell(); }); return b; }
  function isBlocked(cell) { return cell.armor > 0 || cell.locked; }
  function isOccupied(cell) { return cell.fill > 0 || cell.armor > 0 || cell.locked; }
  function isFree(cell) { return !cell.fill && !cell.armor && !cell.locked; }

  // lines along 3 axes
  var LINES = [];
  (function () {
    var groups = [{}, {}, {}];
    CELLS.forEach(function (c) {
      var ks = [c.q, c.r, c.q + c.r];
      for (var a = 0; a < 3; a++) { var k = 'a' + ks[a]; (groups[a][k] = groups[a][k] || []).push(c.key); }
    });
    for (var a = 0; a < 3; a++) for (var k in groups[a]) LINES.push({ axis: a, keys: groups[a][k] });
  })();

  function fits(board, piece, q, r) {
    for (var i = 0; i < piece.cells.length; i++) {
      var qq = q + piece.cells[i][0], rr = r + piece.cells[i][1];
      if (!inBoard(qq, rr)) return false;
      if (!isFree(board[key(qq, rr)])) return false;
    }
    return true;
  }
  function pieceFitsAnywhere(board, piece) {
    if (!piece) return false;
    var rots = piece.cells.length === 1 ? 1 : 6;
    var p = { cells: piece.cells.map(function (c) { return c.slice(); }) };
    for (var k = 0; k < rots; k++) {
      for (var i = 0; i < CELLS.length; i++) if (fits(board, p, CELLS[i].q, CELLS[i].r)) return true;
      p.cells = rotateCells(p.cells);
    }
    return false;
  }
  function anyMoveAvailable() {
    var pieces = S.tray.filter(Boolean);
    if (S.hold) pieces.push(S.hold);
    for (var i = 0; i < pieces.length; i++) if (pieceFitsAnywhere(S.board, pieces[i])) return true;
    return false;
  }

  // ------------------------------------------------------------------ pieces
  function makePiece(rng, smallBias) {
    var pool = SHAPES.slice();
    var total = 0;
    var weights = pool.map(function (s) {
      var w = s.w;
      if (s.c.length === 1) w += 6 * (smallBias || 0) + (S && S.upgrades.wildcard ? 5 * S.upgrades.wildcard : 0);
      if (s.c.length === 4 && S && S.stage >= 10) w += 1;
      total += w; return w;
    });
    var x = rng() * total, idx = 0;
    for (; idx < weights.length; idx++) { x -= weights[idx]; if (x <= 0) break; }
    var shape = pool[Math.min(idx, pool.length - 1)];
    var cells = shape.c.map(function (c) { return c.slice(); });
    var rot = Math.floor(rng() * 6);
    for (var i = 0; i < rot; i++) cells = rotateCells(cells);
    return { id: shape.id, cells: normalize(cells), color: Math.floor(rng() * PIECE_COLORS.length), rot: rot };
  }
  function refillTray(forcePlaceable) {
    var rng = S.rng;
    for (var attempt = 0; attempt < 30; attempt++) {
      var tray = [makePiece(rng), makePiece(rng), makePiece(rng)];
      if (!forcePlaceable || tray.some(function (p) { return pieceFitsAnywhere(S.board, p); }) || (S.hold && pieceFitsAnywhere(S.board, S.hold))) {
        S.tray = tray; S.selected = -1; renderTray(); return;
      }
    }
    S.tray = [makePiece(rng), makePiece(rng), makePiece(rng)];
    S.selected = -1; renderTray();
  }

  // ------------------------------------------------------------------ stage setup
  function stageTarget(n) { return Math.round((1500 + (n - 1) * 330 + Math.pow(Math.max(0, n - 6), 1.3) * 60) / 10) * 10; }
  function stageSeed(mode, n) {
    if (mode === 'daily') return hashStr('hexacore-daily-' + todayKey() + '-' + n);
    if (mode === 'endless') return hashStr('hexacore-endless-' + runNonce + '-' + n);
    return hashStr('hexacore-campaign-' + n);
  }
  var runNonce = Math.floor(Math.random() * 1e9);
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  function setupStage(n, keepScore) {
    S.stage = n;
    var rng = mulberry32(stageSeed(S.mode, n));
    S.rng = rng;
    S.board = emptyBoard();
    S.stageScore = 0;
    S.chainLevel = 0; S.chainMult = 1;
    S.history = null;
    S.freeUndo = profile.chip === 'undo' ? 1 : 0;
    S.turn = 0; S.purgeUsed = false; S.stuck = false;
    S.hold = null;
    var diff = S.mode === 'campaign' ? n : Math.min(30, n + 2);
    S.target = S.mode === 'campaign' ? stageTarget(n) : Math.round(stageTarget(diff) * 1.15 / 10) * 10;

    // pre-filled clusters for texture
    var fillCount = Math.min(16, 3 + Math.floor(diff * 0.9));
    var inner = CELLS.filter(function (c) { return Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(c.q + c.r)) <= 3; });
    var placed = 0, guard = 0;
    while (placed < fillCount && guard++ < 300) {
      var c = inner[Math.floor(rng() * inner.length)];
      var cell = S.board[c.key];
      if (!isFree(cell)) continue;
      // avoid completing lines accidentally: only fill if line fill ratio stays modest
      cell.fill = 1; cell.color = Math.floor(rng() * PIECE_COLORS.length);
      if (lineMaxFill(S.board) > 0.78) { cell.fill = 0; continue; }
      placed++;
    }
    function freeSpot(maxRing) {
      for (var g = 0; g < 200; g++) {
        var cc = CELLS[Math.floor(rng() * CELLS.length)];
        if (Math.max(Math.abs(cc.q), Math.abs(cc.r), Math.abs(cc.q + cc.r)) > maxRing) continue;
        if (isFree(S.board[cc.key]) && !S.board[cc.key].core) return S.board[cc.key];
      }
      return null;
    }
    var s;
    if (diff >= 1) {
      var cores = diff >= 8 ? 3 : 2;
      for (var i = 0; i < cores; i++) { s = freeSpot(3); if (s) { s.core = (diff >= 4 && i === 0) ? 3 : 2; } }
    }
    if (diff >= 3) {
      var arm = Math.min(6, 2 + Math.floor((diff - 3) / 3));
      for (var j = 0; j < arm; j++) { s = freeSpot(3); if (s) { s.armor = 1; } }
    }
    if (diff >= 5) {
      var rel = diff >= 12 ? 3 : 2;
      for (var k = 0; k < rel; k++) { s = freeSpot(3); if (s) { s.relay = true; s.fill = 1; s.color = 4; } }
    }
    if (diff >= 7) {
      var vol = diff >= 14 ? 3 : 2;
      for (var m = 0; m < vol; m++) { s = freeSpot(3); if (s) { s.vol = 4 + (S.upgrades.stabilizer || 0) * 2; s.fill = 1; s.color = 1; } }
    }
    refillTray(true);
    updateHoldUi();
    if (S.mode === 'campaign') {
      var msg = diff === 1 ? 'mechCore' : diff === 3 ? 'mechArmor' : diff === 5 ? 'mechRelay' : diff === 7 ? 'mechVolatile' : null;
      if (msg && n > 0) setTimeout(function () { toast(t(msg)); }, 500);
    }
    updateHud();
    saveRunSnapshot();
  }
  function lineMaxFill(board) {
    var mx = 0;
    LINES.forEach(function (L) { var f = L.keys.filter(function (k) { return isOccupied(board[k]); }).length / L.keys.length; if (f > mx) mx = f; });
    return mx;
  }

  // ------------------------------------------------------------------ scoring helpers
  function up(id) { return S.upgrades[id] || 0; }
  function chainMultiplier(level) {
    if (level <= 1) return 1;
    var base = level === 2 ? 1.5 : level === 3 ? 2 : 3 + (level - 4) * 0.5;
    var extra = (base - 1) * (1 + 0.35 * up('chainSurge'));
    return Math.round((1 + extra) * 100) / 100;
  }
  function baseMult() { return profile.chip === 'multiplier' ? 1.15 : 1; }
  function shardMult() { return (1 + 0.4 * up('shardExtractor')) * (profile.chip === 'magnet' ? 1.25 : 1); }

  function fullLines(board, extra) {
    var res = [];
    LINES.forEach(function (L) {
      var full = L.keys.every(function (k) { var c = board[k]; return isOccupied(c) || (extra && extra[k]); });
      if (full) res.push(L);
    });
    return res;
  }

  // ------------------------------------------------------------------ placement
  function snapshotHistory() {
    S.history = JSON.stringify({ board: S.board, tray: S.tray, hold: S.hold, score: S.score, stageScore: S.stageScore, chainLevel: S.chainLevel, chainMult: S.chainMult, turn: S.turn, runShards: S.runShards, linesTotal: S.linesTotal, clearsCount: S.clearsCount, bestChain: S.bestChain });
  }

  function placePiece(slot, q, r) {
    if (!S || S.over || S.stuck || S.draftOpen) return false;
    var piece = slot === 'hold' ? S.hold : S.tray[slot];
    if (!piece) return false;
    if (!fits(S.board, piece, q, r)) { Audio.invalid(); shake = 6; return false; }
    snapshotHistory();
    startGameplay();
    piece.cells.forEach(function (c) {
      var cell = S.board[key(q + c[0], r + c[1])];
      cell.fill = 1; cell.color = piece.color;
      spawnSnap(q + c[0], r + c[1]);
    });
    if (slot === 'hold') S.hold = null; else S.tray[slot] = null;
    S.selected = -1;
    var gained = Math.round(piece.cells.length * 5 * baseMult());
    addScore(gained);
    Audio.place();
    S.turn++;
    if (!profile.firstPlaced) { profile.firstPlaced = true; saveProfile(); }
    S.hintActive = false; updateHint();

    resolveClears(false);
    tickVolatiles();

    if (S.tray.every(function (p) { return !p; })) refillTray(false);
    renderTray(); updateHoldUi();

    if (checkStageComplete()) return true;
    if (!anyMoveAvailable()) onStuck();
    updateHud();
    saveRunSnapshot();
    return true;
  }

  function addScore(n) { S.score += n; S.stageScore += n; }

  function neighborsOf(k) {
    var c = CELL_MAP[k];
    return DIRS.map(function (d) { return key(c.q + d[0], c.r + d[1]); }).filter(function (kk) { return CELL_MAP[kk]; });
  }

  function resolveClears(silent) {
    var lines = fullLines(S.board);
    if (!lines.length) { S.chainLevel = 0; S.chainMult = 1; return 0; }
    S.chainLevel += lines.length; // 2+ lines in one placement (multi-axis) jump the Overdrive chain
    S.chainMult = chainMultiplier(S.chainLevel);
    if (S.chainMult > S.bestChain) S.bestChain = S.chainMult;
    var inLines = {};
    lines.forEach(function (L) { L.keys.forEach(function (k) { inLines[k] = true; }); });

    var lineScore = 0, coreShards = 0;
    lines.forEach(function (L) {
      var corePow = 1;
      L.keys.forEach(function (k) { var c = S.board[k]; if (c.core) corePow = Math.max(corePow, c.core + up('coreAmp')); });
      lineScore += L.keys.length * 12 * corePow * (1 + 0.25 * up('wideSweep'));
      spawnSweep(L);
    });
    var total = Math.round(lineScore * S.chainMult * baseMult());
    addScore(total);
    S.linesTotal += lines.length;

    // clear cells, handle specials
    var cracked = 0, relays = [], defused = 0;
    Object.keys(inLines).forEach(function (k) {
      var c = S.board[k];
      if (c.armor > 0) { c.armor = 0; c.fill = 1; c.color = 3; cracked++; spawnRing(k, '#F59E0B'); return; }
      if (c.locked) { c.locked = false; spawnRing(k, '#94A3B8'); return; }
      if (c.relay) { relays.push(k); c.relay = false; }
      if (c.vol > 0) { c.vol = 0; defused++; coreShards += 3; addScore(150); spawnRing(k, '#F43F5E'); spawnFloat(k, '+150', '#F43F5E'); }
      if (c.fill) { spawnBurst(k, PIECE_COLORS[c.color] || '#22D3EE'); c.fill = 0; }
    });
    // armored hexes adjacent to cleared lines crack
    var crackedSet = {};
    Object.keys(inLines).forEach(function (k) {
      neighborsOf(k).forEach(function (nk) {
        var n = S.board[nk];
        if (n.armor > 0 && !crackedSet[nk]) { n.armor = 0; n.fill = 1; n.color = 3; crackedSet[nk] = true; cracked++; spawnRing(nk, '#F59E0B'); }
      });
    });
    S.clearsCount += lines.length;
    // armor breaker upgrade
    if (up('armorBreaker')) {
      var period = 3;
      if (Math.floor(S.clearsCount / period) > Math.floor((S.clearsCount - lines.length) / period)) {
        var armored = Object.keys(S.board).filter(function (k) { return S.board[k].armor > 0; });
        for (var i = 0; i < 2 * up('armorBreaker') && armored.length; i++) {
          var ak = armored.splice(Math.floor(S.rng() * armored.length), 1)[0];
          S.board[ak].armor = 0; S.board[ak].fill = 1; S.board[ak].color = 3; cracked++; spawnRing(ak, '#F59E0B');
        }
      }
    }
    // relay pulses
    relays.forEach(function (rk) {
      var count = 3 * (1 + up('relayOver')) + (profile.chip === 'relay' ? 1 : 0);
      var cands = Object.keys(S.board).filter(function (k) { return (S.board[k].fill && !S.board[k].relay) || S.board[k].armor > 0 || S.board[k].locked; });
      // prefer near relay
      var rc = CELL_MAP[rk];
      cands.sort(function (a, b) { return hexDist(CELL_MAP[a], rc) - hexDist(CELL_MAP[b], rc) + (S.rng() - 0.5) * 2; });
      for (var i = 0; i < count && i < cands.length; i++) {
        var k = cands[i], c = S.board[k];
        spawnLaser(rk, k);
        if (c.armor > 0) { c.armor = 0; c.fill = 1; c.color = 3; cracked++; }
        else if (c.locked) { c.locked = false; }
        else { if (c.vol > 0) { c.vol = 0; defused++; coreShards += 3; addScore(150); } c.fill = 0; spawnBurst(k, '#A78BFA'); }
        addScore(20);
      }
      Audio.laser();
    });
    coreShards += lines.length;
    var sh = Math.round(coreShards * shardMult());
    S.runShards += sh;

    if (!silent) {
      var anchor = Object.keys(inLines)[0];
      spawnFloat(anchor, '+' + total + (S.chainMult > 1 ? '  ×' + S.chainMult : ''), S.chainMult > 1 ? '#F59E0B' : '#22D3EE');
      if (lines.length >= 2 || S.chainLevel >= 2) { Audio.chain(S.chainLevel + lines.length); flash = 0.5; banner(t('overdrive') + ' ×' + S.chainMult); }
      else Audio.clear(lines.length);
      if (cracked) { Audio.crack(); }
      if (defused) toast(t('overloadBonus') + ' +' + defused * 3 + ' ◆');
      if (lines.length >= 2 && SDK && SDK.happyTime) SDK.happyTime();
    }
    return lines.length;
  }
  function hexDist(a, b) { return (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2; }

  function tickVolatiles() {
    var detonated = 0;
    Object.keys(S.board).forEach(function (k) {
      var c = S.board[k];
      if (c.vol > 0 && c.fill) {
        c.vol--;
        if (c.vol <= 0) {
          c.vol = 0; c.fill = 0; detonated++;
          spawnRing(k, '#F43F5E');
          neighborsOf(k).forEach(function (nk) { var n = S.board[nk]; if (isFree(n) && !n.core) { n.locked = true; spawnRing(nk, '#94A3B8'); } });
        }
      }
    });
    if (detonated) { Audio.overload(); shake = 10; toast(t('overloadBlast')); }
  }

  // ------------------------------------------------------------------ stage flow
  function checkStageComplete() {
    if (S.stageScore < S.target) return false;
    var bonus = Math.round(20 + S.stage * 4);
    S.runShards += Math.round(bonus * shardMult());
    S.stageShards = Math.round(bonus * shardMult());
    Audio.stageClear();
    if (SDK && SDK.happyTime) SDK.happyTime();
    updateHud();
    if (S.mode === 'campaign') profile.campaignStage = Math.max(profile.campaignStage, Math.min(S.stage + 1, 60));
    if (S.mode === 'daily' && S.stage >= 3) { setTimeout(function () { endRun('daily'); }, 700); return true; }
    setTimeout(function () { openDraft(); }, 750);
    return true;
  }

  function onStuck() {
    S.stuck = true;
    Audio.gameOver();
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    $('stuck-kicker').textContent = t('gridLocked');
    $('stuck-title').textContent = t('noFit');
    $('stuck-text').textContent = t('purgeText');
    $('btn-purge').textContent = t('purge');
    $('btn-end-run').textContent = t('endRun');
    $('btn-purge').style.display = S.continues >= 3 ? 'none' : '';
    show('ov-stuck');
  }

  function doPurge() {
    hide('ov-stuck');
    S.stuck = false;
    S.continues++;
    CELLS.forEach(function (c) {
      if (hexDist(c, { q: 0, r: 0 }) <= 1) {
        var cell = S.board[c.key];
        cell.fill = 0; cell.armor = 0; cell.locked = false; cell.relay = false; cell.vol = 0;
        spawnBurst(c.key, '#22D3EE');
      }
    });
    spawnRing('0,0', '#22D3EE');
    refillTray(true);
    Audio.reward();
    toast(t('purged'));
    startGameplay();
    if (!anyMoveAvailable()) onStuck();
    updateHud();
  }

  // ------------------------------------------------------------------ draft
  var draftOptions = [];
  function rollDraft() {
    var pool = UPGRADES.filter(function (u) { return up(u.id) < u.max; });
    var out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(S.rng() * pool.length), 1)[0]);
    draftOptions = out;
    renderDraft();
  }
  function openDraft() {
    if (S.over) return;
    S.draftOpen = true;
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    $('draft-kicker').textContent = S.mode === 'campaign' ? t('stageCleared', { n: S.stage }) : t('waveCleared', { n: S.stage });
    $('draft-title').textContent = t('chooseModule');
    $('btn-reroll').textContent = t('reroll');
    $('btn-reroll').disabled = false;
    $('btn-skip-draft').textContent = t('skip');
    rollDraft();
    show('ov-draft');
    Audio.draft();
  }
  function renderDraft() {
    var box = $('draft-cards');
    box.innerHTML = '';
    draftOptions.forEach(function (u) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'draft-card'; b.dataset.up = u.id;
      var txt = u[lang] || u.en;
      b.innerHTML = '<span class="dc-ico">' + u.ico + '</span><span class="dc-name">' + txt[0] + '</span><span class="dc-desc">' + txt[1] + '</span><span class="dc-lvl">' + t('lvl') + ' ' + (up(u.id) + 1) + '/' + u.max + '</span>';
      b.onclick = function () { pickUpgrade(u.id); };
      box.appendChild(b);
    });
  }
  function pickUpgrade(id) {
    if (id) S.upgrades[id] = up(id) + 1;
    if (id === 'stabilizer') Object.keys(S.board).forEach(function (k) { if (S.board[k].vol > 0) S.board[k].vol += 2; });
    hide('ov-draft');
    S.draftOpen = false;
    Audio.select();
    updateHoldUi();
    proceedWithInterstitial('stage_break', function () {
      setupStage(S.stage + 1, true);
      startGameplay();
    });
  }

  // ------------------------------------------------------------------ run lifecycle
  function startRun(mode, stage) {
    runNonce = Math.floor(Math.random() * 1e9);
    S = newRunState(mode, stage || 1);
    S.mode = mode;
    hideAll();
    document.querySelectorAll('.mode-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.mode === mode); });
    setupStage(stage || 1);
    updateHint();
  }

  function endRun(reason) {
    if (S.over) return;
    S.over = true;
    hide('ov-stuck');
    if (SDK && SDK.gameplayStop) SDK.gameplayStop();
    var shards = S.runShards;
    S.summaryShards = shards; S.summaryDoubled = false;
    profile.shards += shards;
    if (S.mode === 'endless') profile.bestEndless = Math.max(profile.bestEndless, S.score);
    if (S.mode === 'campaign') profile.bestCampaign = Math.max(profile.bestCampaign, S.score);
    if (S.mode === 'daily') { var dk = todayKey(); profile.dailyBest[dk] = Math.max(profile.dailyBest[dk] || 0, S.score); }
    saveProfile();
    $('sum-kicker').textContent = reason === 'daily' ? t('dailyDone') : reason === 'campaign' ? t('campaignComplete') : t('runComplete');
    $('sum-title').textContent = t('gridReport');
    $('lbl-sum-score').textContent = t('score'); $('lbl-sum-stage').textContent = S.mode === 'campaign' ? t('stage') : t('wave');
    $('lbl-sum-lines').textContent = t('lines'); $('lbl-sum-chain').textContent = t('bestChain');
    $('sum-score').textContent = S.score; $('sum-stage').textContent = S.stage; $('sum-lines').textContent = S.linesTotal; $('sum-chain').textContent = '×' + S.bestChain;
    $('lbl-sum-shards').textContent = t('shards'); $('sum-shards').textContent = '+' + shards;
    $('btn-double').textContent = t('doubleShards'); $('btn-double').disabled = shards <= 0;
    $('btn-again').textContent = t('again'); $('btn-sum-arsenal').textContent = t('arsenal');
    show('ov-summary');
    clearRunSnapshot();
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
    if (!S.gameplayStarted) { S.gameplayStarted = true; if (SDK && SDK.gameplayStart) SDK.gameplayStart(); }
    else if (SDK && SDK.gameplayStart) SDK.gameplayStart();
  }

  // ------------------------------------------------------------------ tools
  function holdUnlocked() { return up('reserveBay') > 0 || profile.chip === 'reserve'; }
  function rotatePiece(slot) {
    var p = slot === 'hold' ? S.hold : S.tray[slot];
    if (!p) return;
    p.cells = normalize(rotateCells(p.cells));
    p.rot = (p.rot + 1) % 6;
    Audio.rotate();
    renderTray(); updateHoldUi();
  }
  function rotateSelected() {
    if (drag && drag.moved) { rotatePiece(drag.slot); return; }
    if (S.selected === -1 || S.selected == null) {
      var idx = S.tray.findIndex(Boolean);
      if (idx < 0) return;
      S.selected = idx;
    }
    rotatePiece(S.selected === 3 ? 'hold' : S.selected);
  }
  function onHoldTap() {
    if (!holdUnlocked()) { toast(t('holdLocked')); Audio.invalid(); return; }
    if (S.selected >= 0 && S.selected < 3 && S.tray[S.selected]) {
      var tmp = S.hold; S.hold = S.tray[S.selected]; S.tray[S.selected] = tmp;
      S.selected = -1; Audio.select();
    } else if (S.hold) {
      S.selected = S.selected === 3 ? -1 : 3; Audio.select();
    } else toast(t('holdHint'));
    renderTray(); updateHoldUi();
    if (!anyMoveAvailable() && !S.stuck && !S.over) onStuck();
  }
  function doUndo() {
    if (!S.history) { toast(t('cantUndo')); return; }
    var apply = function () {
      var h = JSON.parse(S.history);
      S.board = h.board; S.tray = h.tray; S.hold = h.hold; S.score = h.score; S.stageScore = h.stageScore;
      S.chainLevel = h.chainLevel; S.chainMult = h.chainMult; S.turn = h.turn; S.runShards = h.runShards;
      S.linesTotal = h.linesTotal; S.clearsCount = h.clearsCount; S.bestChain = h.bestChain;
      S.history = null; S.stuck = false; hide('ov-stuck');
      renderTray(); updateHoldUi(); updateHud(); toast(t('undoDone')); Audio.reward(); startGameplay();
    };
    if (S.freeUndo > 0) { S.freeUndo--; apply(); updateHud(); return; }
    runRewarded('tactical_undo', apply);
  }
  function doSwap() {
    runRewarded('tactical_swap', function () { refillTray(true); toast(t('swapDone')); Audio.reward(); if (S.stuck && anyMoveAvailable()) { S.stuck = false; hide('ov-stuck'); startGameplay(); } });
  }

  // ------------------------------------------------------------------ persistence
  function saveProfile() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(profile)); } catch (e) {}
    if (SDK && SDK.saveData) { try { SDK.saveData(profile, SAVE_KEY); } catch (e) {} }
  }
  function saveRunSnapshot() {
    try { localStorage.setItem(SAVE_KEY + '_run', JSON.stringify({ mode: S.mode, stage: S.stage })); } catch (e) {}
  }
  function clearRunSnapshot() { try { localStorage.removeItem(SAVE_KEY + '_run'); } catch (e) {} }

  // ------------------------------------------------------------------ DOM helpers
  function $(id) { return document.getElementById(id); }
  function show(id) { $(id).classList.remove('hidden'); }
  function hide(id) { $(id).classList.add('hidden'); }
  function hideAll() { ['ov-draft', 'ov-stuck', 'ov-summary', 'ov-arsenal'].forEach(hide); }
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast'); el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 2400);
  }
  var bannerQueue = [];
  function banner(text) { bannerQueue.push({ text: text, life: 1.3 }); }

  function applyI18n() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    $('ui-sub').textContent = t('sub');
    $('mode-campaign').textContent = t('campaign'); $('mode-endless').textContent = t('endless'); $('mode-daily').textContent = t('daily');
    $('btn-lang').textContent = t('langBtn');
    $('lbl-hold').textContent = t('hold'); $('lbl-rotate').textContent = t('rotate'); $('lbl-undo').textContent = t('undo'); $('lbl-swap').textContent = t('swap');
    $('lbl-score').textContent = t('score'); $('lbl-target').textContent = t('target'); $('lbl-chain').textContent = t('chain'); $('lbl-best').textContent = t('best');
    $('btn-mute').textContent = profile.muted ? '✕' : '♪';
    $('arsenal-title').textContent = t('arsenal'); $('lbl-chassis').textContent = t('chassis');
    $('lbl-chips').childNodes[0].nodeValue = t('chips') + ' ';
    $('lbl-chip-note').textContent = t('chipNote');
    if (S && S.draftOpen) { $('draft-title').textContent = t('chooseModule'); $('btn-reroll').textContent = t('reroll'); $('btn-skip-draft').textContent = t('skip'); renderDraft(); }
    updateHud(); updateHint(); updateHoldUi();
  }
  function updateHint() {
    var h = $('hint');
    h.textContent = t('hint');
    h.classList.toggle('gone', !(S && S.hintActive));
  }
  function updateHoldUi() {
    var b = $('btn-hold');
    if (!b) return;
    b.classList.toggle('locked', !holdUnlocked());
    b.classList.toggle('filled', !!S.hold);
    b.classList.toggle('selected', S.selected === 3);
    $('sub-undo') && ($('sub-undo').textContent = S.freeUndo > 0 ? t('free') : t('ad'));
    drawHold();
  }
  function bestForMode() {
    if (S.mode === 'endless') return profile.bestEndless;
    if (S.mode === 'daily') return profile.dailyBest[todayKey()] || 0;
    return profile.bestCampaign;
  }
  function updateHud() {
    if (!S) return;
    $('lbl-stage').textContent = S.mode === 'campaign' ? t('stage') : S.mode === 'daily' ? t('day') : t('wave');
    $('val-stage').textContent = S.mode === 'daily' ? S.stage + '/3' : S.stage;
    $('val-score').textContent = S.score;
    $('val-target').textContent = S.stageScore + ' / ' + S.target;
    $('goal-bar').style.width = Math.min(100, (S.stageScore / S.target) * 100) + '%';
    $('val-chain').textContent = '×' + (S.chainMult || 1);
    $('val-best').textContent = Math.max(bestForMode(), S.score);
    $('val-shards-top').textContent = profile.shards;
  }

  // ------------------------------------------------------------------ rendering
  var canvas = $('board'), ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1, size = 30, ox = 0, oy = 0;
  var effects = [], floats = [], banners = [], flash = 0, shake = 0, time = 0;
  var hover = null; // {slot, q, r, valid}
  var drag = null;

  function chassis() { return CHASSIS.filter(function (c) { return c.id === profile.chassis; })[0] || CHASSIS[0]; }

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    DPR = Math.min(global.devicePixelRatio || 1, 2.5);
    W = Math.max(100, rect.width); H = Math.max(100, rect.height);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // board extents for pointy top radius 4: width = sqrt(3)*size*(2*4+1), height = size*(1.5*8+2)
    var byW = (W - 16) / (Math.sqrt(3) * 9);
    var byH = (H - 34) / 14;
    size = Math.max(8, Math.min(byW, byH));
    ox = W / 2; oy = (H - 16) / 2;
  }
  function hexToPx(q, r) { return { x: ox + size * Math.sqrt(3) * (q + r / 2), y: oy + size * 1.5 * r }; }
  function pxToHex(x, y) {
    var px = (x - ox) / size, py = (y - oy) / size;
    var q = (Math.sqrt(3) / 3) * px - (1 / 3) * py, r = (2 / 3) * py;
    return hexRound(q, r);
  }
  function hexRound(q, r) {
    var s = -q - r, rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
    var dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
    return { q: rq, r: rr };
  }
  function hexPath(c, x, y, s) {
    c.beginPath();
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 180 * (60 * i - 30);
      var px = x + s * Math.cos(a), py = y + s * Math.sin(a);
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, r + amt)); g = Math.max(0, Math.min(255, g + amt)); b = Math.max(0, Math.min(255, b + amt));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function drawTile(c, x, y, s, color, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    hexPath(c, x, y, s * 0.9);
    var g = c.createLinearGradient(x - s, y - s, x + s, y + s);
    g.addColorStop(0, shade(color, 50)); g.addColorStop(0.5, color); g.addColorStop(1, shade(color, -60));
    c.fillStyle = g; c.fill();
    c.lineWidth = Math.max(1, s * 0.06); c.strokeStyle = shade(color, 80); c.stroke();
    // machined inner facet
    hexPath(c, x, y, s * 0.55);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = Math.max(1, s * 0.04); c.stroke();
    c.beginPath(); c.moveTo(x - s * 0.45, y - s * 0.2); c.lineTo(x, y - s * 0.5); c.lineTo(x + s * 0.45, y - s * 0.2);
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke();
    c.restore();
  }

  function draw() {
    var ch = chassis();
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (shake > 0.2) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.85; }
    // chassis plate
    var plateR = size * Math.sqrt(3) * 4.9;
    hexPath(ctx, ox, oy, plateR / Math.sqrt(3) * 1.0 + size * 0.0);
    ctx.save();
    ctx.translate(ox, oy); ctx.rotate(Math.PI / 6); ctx.translate(-ox, -oy);
    hexPath(ctx, ox, oy, size * 8.9);
    var pg = ctx.createRadialGradient(ox, oy, size, ox, oy, size * 9);
    pg.addColorStop(0, shade(ch.cell, 8)); pg.addColorStop(1, ch.bg);
    ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = ch.edge; ctx.stroke();
    ctx.restore();

    var preview = computePreview();
    var ghostHint = null;
    if (S.hintActive && !drag && S.selected < 0) ghostHint = firstHintPlacement();

    CELLS.forEach(function (c) {
      var p = hexToPx(c.q, c.r), cell = S.board[c.key];
      hexPath(ctx, p.x, p.y, size * 0.92);
      ctx.fillStyle = ch.cell; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = ch.edge; ctx.stroke();
      if (cell.core) {
        var pulse = 0.6 + 0.4 * Math.sin(time * 3);
        ctx.save();
        ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 14 * pulse;
        hexPath(ctx, p.x, p.y, size * 0.78); ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }
      if (cell.locked) {
        hexPath(ctx, p.x, p.y, size * 0.86); ctx.fillStyle = '#1e293b'; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.strokeStyle = 'rgba(148,163,184,.55)'; ctx.lineWidth = 2;
        for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * size * 0.3 - size, p.y + size); ctx.lineTo(p.x + i * size * 0.3 + size, p.y - size); ctx.stroke(); }
        ctx.restore();
        hexPath(ctx, p.x, p.y, size * 0.86); ctx.strokeStyle = '#64748B'; ctx.stroke();
      }
      if (cell.fill && !cell.locked) {
        var col = cell.relay ? '#A78BFA' : cell.vol > 0 ? '#FB7185' : PIECE_COLORS[cell.color] || '#22D3EE';
        drawTile(ctx, p.x, p.y, size, col);
      }
      if (cell.core) {
        ctx.fillStyle = '#FDE68A'; ctx.font = '700 ' + Math.round(size * 0.5) + 'px ' + 'sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.save(); ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
        ctx.fillText('×' + (cell.core + up('coreAmp')), p.x, p.y + 1);
        ctx.restore();
      }
      if (cell.relay) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(time * 1.5);
        ctx.strokeStyle = '#EDE9FE'; ctx.lineWidth = 1.5;
        for (var k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-size * 0.42, 0); ctx.lineTo(size * 0.42, 0); ctx.stroke(); }
        ctx.restore();
      }
      if (cell.vol > 0) {
        ctx.beginPath(); ctx.arc(p.x, p.y, size * 0.42, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10,15,26,.75)'; ctx.fill();
        ctx.fillStyle = cell.vol <= 1 ? '#FECACA' : '#FFF'; ctx.font = '700 ' + Math.round(size * 0.52) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(cell.vol), p.x, p.y + 1);
      }
      if (cell.armor > 0) {
        drawTile(ctx, p.x, p.y, size, '#64748B');
        hexPath(ctx, p.x, p.y, size * 0.62); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = '#E2E8F0';
        [[0, -1], [0.8, 0.5], [-0.8, 0.5]].forEach(function (o) { ctx.beginPath(); ctx.arc(p.x + o[0] * size * 0.38, p.y + o[1] * size * 0.38, size * 0.07, 0, 7); ctx.fill(); });
      }
      if (preview && preview.clearKeys[c.key]) {
        ctx.save(); ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 16;
        hexPath(ctx, p.x, p.y, size * 0.92); ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
      }
    });

    // ghost hint for the very first placement
    if (ghostHint) {
      var a = 0.25 + 0.25 * (0.5 + 0.5 * Math.sin(time * 4));
      ghostHint.cells.forEach(function (cc) {
        var p = hexToPx(ghostHint.q + cc[0], ghostHint.r + cc[1]);
        hexPath(ctx, p.x, p.y, size * 0.86);
        ctx.fillStyle = 'rgba(34,211,238,' + a + ')'; ctx.fill();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(165,243,252,.9)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
      });
    }

    // hover / drag preview
    if (preview) {
      preview.piece.cells.forEach(function (cc) {
        var qq = preview.q + cc[0], rr = preview.r + cc[1];
        if (!inBoard(qq, rr)) return;
        var p = hexToPx(qq, rr);
        if (preview.valid) drawTile(ctx, p.x, p.y, size, PIECE_COLORS[preview.piece.color], 0.55);
        else { hexPath(ctx, p.x, p.y, size * 0.86); ctx.fillStyle = 'rgba(244,63,94,.35)'; ctx.fill(); ctx.strokeStyle = '#F43F5E'; ctx.stroke(); }
      });
      if (preview.valid && preview.lines) {
        preview.lines.forEach(function (L) {
          var a = hexToPx(CELL_MAP[L.keys[0]].q, CELL_MAP[L.keys[0]].r), b = hexToPx(CELL_MAP[L.keys[L.keys.length - 1]].q, CELL_MAP[L.keys[L.keys.length - 1]].r);
          ctx.save(); ctx.shadowColor = '#FBBF24'; ctx.shadowBlur = 18;
          ctx.strokeStyle = 'rgba(251,191,36,.85)'; ctx.lineWidth = size * 0.16; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.restore();
        });
      }
    }

    // effects
    effects = effects.filter(function (e) { return e.life > 0; });
    effects.forEach(function (e) {
      e.life -= 1 / 60;
      var k = Math.max(0, e.life / e.max);
      var p = hexToPx(e.q, e.r);
      ctx.save();
      if (e.type === 'snap') {
        hexPath(ctx, p.x, p.y, size * (0.9 + (1 - k) * 0.35)); ctx.strokeStyle = 'rgba(165,243,252,' + k * 0.8 + ')'; ctx.lineWidth = 2; ctx.stroke();
      } else if (e.type === 'ring') {
        ctx.beginPath(); ctx.arc(p.x, p.y, size * (0.4 + (1 - k) * 1.6), 0, Math.PI * 2); ctx.strokeStyle = e.color; ctx.globalAlpha = k; ctx.lineWidth = 3 * k + 0.5; ctx.stroke();
      } else if (e.type === 'burst') {
        for (var i = 0; i < 6; i++) {
          var ang = (Math.PI / 3) * i + 0.3, d = size * (0.3 + (1 - k) * 1.3);
          ctx.globalAlpha = k; ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d, size * 0.12 * k + 0.5, 0, 7); ctx.fill();
        }
      } else if (e.type === 'sweep') {
        var A = hexToPx(e.a.q, e.a.r), B = hexToPx(e.b.q, e.b.r);
        var prog = 1 - k;
        ctx.shadowColor = '#A5F3FC'; ctx.shadowBlur = 24;
        ctx.strokeStyle = 'rgba(224,252,255,' + Math.min(1, k * 1.4) + ')'; ctx.lineWidth = size * 0.5 * k + 1; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A.x + (B.x - A.x) * Math.min(1, prog * 1.6), A.y + (B.y - A.y) * Math.min(1, prog * 1.6)); ctx.stroke();
      } else if (e.type === 'laser') {
        var A2 = hexToPx(e.a.q, e.a.r), B2 = hexToPx(e.b.q, e.b.r);
        ctx.strokeStyle = 'rgba(196,181,253,' + k + ')'; ctx.lineWidth = 3; ctx.shadowColor = '#A78BFA'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(A2.x, A2.y); ctx.lineTo(B2.x, B2.y); ctx.stroke();
      }
      ctx.restore();
    });
    floats = floats.filter(function (f) { return f.life > 0; });
    floats.forEach(function (f) {
      f.life -= 1 / 60;
      var p = hexToPx(f.q, f.r);
      var k = f.life / f.max;
      ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.5); ctx.fillStyle = f.color; ctx.font = '700 ' + Math.round(size * 0.62) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.fillText(f.text, Math.max(60, Math.min(W - 60, p.x)), p.y - (1 - k) * size * 2);
      ctx.restore();
    });
    banners = bannerQueue.filter(function (b) { return b.life > 0; });
    bannerQueue = banners;
    banners.forEach(function (b, i) {
      b.life -= 1 / 60;
      ctx.save(); ctx.globalAlpha = Math.min(1, b.life * 2);
      ctx.font = '700 ' + Math.round(Math.max(18, size * 0.8)) + 'px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#FBBF24'; ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 20;
      ctx.fillText(b.text, W / 2, H * 0.22 - (1.3 - b.life) * 20 + i * 30);
      ctx.restore();
    });
    if (flash > 0) { ctx.fillStyle = 'rgba(165,243,252,' + flash * 0.25 + ')'; ctx.fillRect(0, 0, W, H); flash -= 1 / 40; }
    ctx.restore();

    // dragged piece floating
    if (drag && drag.moved) drawDragPiece();
  }

  function drawDragPiece() {
    var p = drag.piece;
    var s = size;
    p.cells.forEach(function (cc) {
      var x = drag.x + size * Math.sqrt(3) * (cc[0] + cc[1] / 2) - drag.cx;
      var y = drag.y - drag.lift + size * 1.5 * cc[1] - drag.cy;
      drawTile(ctx, x, y, s, PIECE_COLORS[p.color], 0.95);
    });
  }

  function computePreview() {
    if (!hover) return null;
    var piece = hover.slot === 'hold' ? S.hold : S.tray[hover.slot];
    if (!piece) return null;
    var valid = inBoard(hover.q, hover.r) && fits(S.board, piece, hover.q, hover.r);
    var res = { piece: piece, q: hover.q, r: hover.r, valid: valid, clearKeys: {}, lines: [] };
    if (valid) {
      var extra = {};
      piece.cells.forEach(function (c) { extra[key(hover.q + c[0], hover.r + c[1])] = true; });
      res.lines = fullLines(S.board, extra);
      res.lines.forEach(function (L) { L.keys.forEach(function (k) { res.clearKeys[k] = true; }); });
    }
    return res;
  }

  var hintCache = null, hintCacheKey = '';
  function firstHintPlacement() {
    var idx = S.tray.findIndex(Boolean);
    if (idx < 0) return null;
    var p = S.tray[idx];
    var ck = idx + '|' + JSON.stringify(p.cells) + '|' + S.turn + '|' + S.stage;
    if (hintCacheKey === ck) return hintCache;
    hintCacheKey = ck;
    // prefer a placement that clears a line, else near center
    var best = null, bestScore = -1e9;
    for (var i = 0; i < CELLS.length; i++) {
      var c = CELLS[i];
      if (!fits(S.board, p, c.q, c.r)) continue;
      var extra = {};
      p.cells.forEach(function (cc) { extra[key(c.q + cc[0], c.r + cc[1])] = true; });
      var lines = fullLines(S.board, extra).length;
      var score = lines * 100 - hexDist(c, { q: 0, r: 0 }) + Math.random() * 0;
      // count adjacency to existing tiles to suggest useful spots
      p.cells.forEach(function (cc) { neighborsOf(key(c.q + cc[0], c.r + cc[1])).forEach(function (nk) { if (S.board[nk].fill) score += 2; }); });
      if (score > bestScore) { bestScore = score; best = { q: c.q, r: c.r, cells: p.cells }; }
    }
    hintCache = best;
    return best;
  }

  function spawnSnap(q, r) { effects.push({ type: 'snap', q: q, r: r, life: 0.35, max: 0.35 }); }
  function spawnRing(k, color) { var c = CELL_MAP[k]; if (c) effects.push({ type: 'ring', q: c.q, r: c.r, color: color, life: 0.6, max: 0.6 }); }
  function spawnBurst(k, color) { var c = CELL_MAP[k]; if (c) effects.push({ type: 'burst', q: c.q, r: c.r, color: color, life: 0.55, max: 0.55 }); }
  function spawnSweep(L) { effects.push({ type: 'sweep', a: CELL_MAP[L.keys[0]], b: CELL_MAP[L.keys[L.keys.length - 1]], q: 0, r: 0, life: 0.6, max: 0.6 }); }
  function spawnLaser(a, b) { effects.push({ type: 'laser', a: CELL_MAP[a], b: CELL_MAP[b], q: 0, r: 0, life: 0.45, max: 0.45 }); }
  function spawnFloat(k, text, color) { var c = CELL_MAP[k] || CELL_MAP['0,0']; floats.push({ q: c.q, r: c.r, text: text, color: color, life: 1.2, max: 1.2 }); }

  var lastTs = 0;
  function tick(ts) {
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    time += dt;
    draw();
    global.requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------ tray rendering
  var trayEls = [];
  function buildTray() {
    var tray = $('tray');
    tray.innerHTML = '';
    trayEls = [];
    for (var i = 0; i < 3; i++) {
      (function (i) {
        var slot = document.createElement('div');
        slot.className = 'tray-slot'; slot.dataset.slot = i;
        slot.innerHTML = '<span class="slot-label">0' + (i + 1) + '</span><canvas></canvas>';
        tray.appendChild(slot);
        trayEls.push(slot);
        slot.addEventListener('pointerdown', function (e) { onTrayDown(e, i); });
        slot.addEventListener('contextmenu', function (e) { e.preventDefault(); rotatePiece(i); });
      })(i);
    }
  }
  function renderTray() {
    if (!trayEls.length) return;
    trayEls.forEach(function (slot, i) {
      var p = S.tray[i];
      slot.classList.toggle('empty', !p);
      slot.classList.toggle('selected', S.selected === i);
      var cv = slot.querySelector('canvas');
      var rect = slot.getBoundingClientRect();
      var d = Math.min(global.devicePixelRatio || 1, 2.5);
      cv.width = Math.max(1, Math.round(rect.width * d)); cv.height = Math.max(1, Math.round(rect.height * d));
      var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
      if (p) drawPieceCentered(c, p, rect.width, rect.height, Math.min(rect.width / 6.2, rect.height / 4.6));
    });
    drawHold();
  }
  function drawHold() {
    var b = $('btn-hold'); if (!b || !S) return;
    var cv = b.querySelector('canvas');
    if (!cv) { cv = document.createElement('canvas'); b.appendChild(cv); }
    var rect = b.getBoundingClientRect();
    var d = Math.min(global.devicePixelRatio || 1, 2.5);
    cv.width = Math.max(1, Math.round(rect.width * d)); cv.height = Math.max(1, Math.round(rect.height * d));
    var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
    if (S.hold) drawPieceCentered(c, S.hold, rect.width, rect.height, Math.min(rect.width / 6.2, rect.height / 4.6));
    else if (!holdUnlocked()) { c.fillStyle = 'rgba(245,158,11,.8)'; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', rect.width / 2, rect.height - 6); }
  }
  function drawPieceCentered(c, p, w, h, s) {
    var pts = p.cells.map(function (cc) { return { x: Math.sqrt(3) * (cc[0] + cc[1] / 2), y: 1.5 * cc[1] }; });
    var minX = Math.min.apply(null, pts.map(function (q) { return q.x; })), maxX = Math.max.apply(null, pts.map(function (q) { return q.x; }));
    var minY = Math.min.apply(null, pts.map(function (q) { return q.y; })), maxY = Math.max.apply(null, pts.map(function (q) { return q.y; }));
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    var saved = size;
    pts.forEach(function (q) { drawTile(c, w / 2 + (q.x - cx) * s, h / 2 + (q.y - cy) * s, s, PIECE_COLORS[p.color]); });
    size = saved;
  }

  // ------------------------------------------------------------------ input
  function boardPoint(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function onTrayDown(e, i) {
    if (!S || S.over || S.draftOpen) return;
    Audio.unlock();
    var p = S.tray[i];
    if (!p) return;
    e.preventDefault();
    var wasSelected = S.selected === i;
    drag = { slot: i, piece: p, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false, wasSelected: wasSelected, pointerType: e.pointerType, lift: 0, cx: 0, cy: 0, id: e.pointerId };
    try { trayEls[i].setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onPointerMove(e) {
    if (drag) {
      var dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) > 8) {
        drag.moved = true;
        S.selected = drag.slot;
        // center offset of piece
        var pts = drag.piece.cells.map(function (cc) { return { x: size * Math.sqrt(3) * (cc[0] + cc[1] / 2), y: size * 1.5 * cc[1] }; });
        drag.cx = (Math.min.apply(null, pts.map(function (q) { return q.x; })) + Math.max.apply(null, pts.map(function (q) { return q.x; }))) / 2;
        drag.cy = (Math.min.apply(null, pts.map(function (q) { return q.y; })) + Math.max.apply(null, pts.map(function (q) { return q.y; }))) / 2;
        renderTray();
      }
      if (drag.moved) {
        drag.x = e.clientX; drag.y = e.clientY;
        drag.lift = drag.pointerType === 'touch' ? size * 1.6 : 0;
        var bp = boardPoint(e);
        var h = pxToHex(bp.x, bp.y - drag.lift);
        // anchor: find board cell such that piece centroid aligns -> compute anchor from centroid cell
        hover = anchorForCentroid(drag.piece, bp.x, bp.y - drag.lift);
      }
      return;
    }
    if (S && S.selected >= 0 && e.pointerType !== 'touch') {
      var bp2 = boardPoint(e);
      if (e.target === canvas) {
        var hh = pxToHex(bp2.x, bp2.y);
        hover = { slot: S.selected === 3 ? 'hold' : S.selected, q: hh.q, r: hh.r };
      }
    }
  }
  function anchorForCentroid(piece, fx, fy) {
    // choose the anchor whose piece centroid is closest to the pointer (lift-adjusted)
    var best = null, bestD = 1e9;
    for (var i = 0; i < CELLS.length; i++) {
      var c = CELLS[i];
      var pts = piece.cells.map(function (cc) { return hexToPx(c.q + cc[0], c.r + cc[1]); });
      var cx = pts.reduce(function (s, p) { return s + p.x; }, 0) / pts.length;
      var cy = pts.reduce(function (s, p) { return s + p.y; }, 0) / pts.length;
      var d = Math.hypot(cx - fx, cy - fy);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (!best || bestD > size * 2.2) return null;
    return { slot: drag ? drag.slot : 0, q: best.q, r: best.r };
  }
  function onPointerUp(e) {
    if (!drag) return;
    var d = drag; drag = null;
    if (d.moved) {
      if (hover && hover.slot === d.slot) {
        var ok = placePiece(d.slot, hover.q, hover.r);
        if (!ok) renderTray();
      }
      hover = null;
    } else {
      // tap: select / deselect / rotate
      if (d.wasSelected) { S.selected = d.slot; rotatePiece(d.slot); }
      else { S.selected = d.slot; Audio.select(); }
      hover = null;
      renderTray();
    }
  }
  function onBoardDown(e) {
    if (!S || S.over || S.draftOpen) return;
    Audio.unlock();
    if (S.selected == null || S.selected < 0) return;
    var bp = boardPoint(e);
    var h = pxToHex(bp.x, bp.y);
    var slot = S.selected === 3 ? 'hold' : S.selected;
    placePiece(slot, h.q, h.r);
    hover = null;
  }

  // ------------------------------------------------------------------ arsenal
  function openArsenal() {
    renderArsenal();
    show('ov-arsenal');
  }
  function renderArsenal() {
    $('val-shards').textContent = profile.shards;
    var cl = $('chassis-list'); cl.innerHTML = '';
    CHASSIS.forEach(function (c) {
      var owned = profile.ownedChassis.indexOf(c.id) >= 0;
      var active = profile.chassis === c.id;
      var el = document.createElement('div');
      el.className = 'ars-item' + (active ? ' active' : '');
      el.innerHTML = '<span class="sw" style="background:radial-gradient(circle at 40% 35%,' + c.accent + ',' + c.cell + ' 60%,' + c.bg + ')"></span><span class="txt"><strong>' + (lang === 'zh' ? c.zh : c.en) + '</strong><small>' + (owned ? '' : '◆ ' + c.cost) + '</small></span>';
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'act' + (active ? ' on' : owned ? '' : ' buy');
      b.textContent = active ? t('equipped') : owned ? t('equip') : '◆ ' + c.cost;
      b.onclick = function () {
        if (!owned) {
          if (profile.shards < c.cost) { toast(t('notEnough')); return; }
          profile.shards -= c.cost; profile.ownedChassis.push(c.id); toast(t('unlocked'));
        }
        profile.chassis = c.id; saveProfile(); Audio.select(); renderArsenal(); updateHud();
      };
      el.appendChild(b); cl.appendChild(el);
    });
    var kl = $('chip-list'); kl.innerHTML = '';
    CHIPS.forEach(function (c) {
      var owned = profile.ownedChips.indexOf(c.id) >= 0;
      var active = profile.chip === c.id;
      var txt = c[lang] || c.en;
      var el = document.createElement('div');
      el.className = 'ars-item' + (active ? ' active' : '');
      el.innerHTML = '<span class="txt"><strong>' + txt[0] + '</strong><small>' + txt[1] + '</small></span>';
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'act' + (active ? ' on' : owned ? '' : ' buy');
      b.textContent = active ? t('equipped') : owned ? t('equip') : '◆ ' + c.cost;
      b.onclick = function () {
        if (!owned) {
          if (profile.shards < c.cost) { toast(t('notEnough')); return; }
          profile.shards -= c.cost; profile.ownedChips.push(c.id); toast(t('unlocked'));
        }
        profile.chip = c.id; saveProfile(); Audio.select(); renderArsenal(); updateHud(); updateHoldUi();
      };
      el.appendChild(b); kl.appendChild(el);
    });
    updateHud();
  }

  // ------------------------------------------------------------------ events
  function bindEvents() {
    buildTray();
    canvas.addEventListener('pointerdown', onBoardDown);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); if (S.selected >= 0) rotateSelected(); });
    global.addEventListener('pointermove', onPointerMove);
    global.addEventListener('pointerup', onPointerUp);
    global.addEventListener('pointercancel', function () { drag = null; hover = null; });
    canvas.addEventListener('pointerleave', function () { if (!drag && S.selected >= 0) hover = null; });
    global.addEventListener('keydown', function (e) {
      if (!S) return;
      if (e.key === 'r' || e.key === 'R' || e.code === 'Space') { e.preventDefault(); rotateSelected(); }
      if (e.key === 'z' || e.key === 'Z') doUndo();
      if (e.key >= '1' && e.key <= '3') { var i = +e.key - 1; if (S.tray[i]) { S.selected = i; renderTray(); } }
      if (e.key === 'Escape') { S.selected = -1; hover = null; renderTray(); }
    });
    $('btn-rotate').onclick = function () { Audio.unlock(); rotateSelected(); };
    $('btn-undo').onclick = function () { Audio.unlock(); doUndo(); };
    $('btn-swap').onclick = function () { Audio.unlock(); doSwap(); };
    $('btn-hold').onclick = function () { Audio.unlock(); onHoldTap(); };
    document.querySelectorAll('.mode-btn').forEach(function (b) {
      b.onclick = function () {
        Audio.unlock(); Audio.click();
        var m = b.dataset.mode;
        var st = m === 'campaign' ? Math.min(profile.campaignStage || 1, 60) : 1;
        proceedWithInterstitial('mode_switch', function () { startRun(m, m === 'campaign' ? 1 : st); });
      };
    });
    $('btn-lang').onclick = function () { lang = lang === 'en' ? 'zh' : 'en'; profile.lang = lang; saveProfile(); applyI18n(); renderTray(); };
    $('btn-mute').onclick = function () { profile.muted = !profile.muted; Audio.setMuted(profile.muted); saveProfile(); applyI18n(); };
    $('btn-restart').onclick = function () { Audio.click(); startRun(S.mode, S.mode === 'campaign' ? S.stage : 1); };
    $('btn-arsenal').onclick = function () { Audio.unlock(); openArsenal(); };
    $('btn-close-arsenal').onclick = function () { hide('ov-arsenal'); };
    $('ov-arsenal').addEventListener('click', function (e) { if (e.target === $('ov-arsenal')) hide('ov-arsenal'); });
    $('btn-reroll').onclick = function () {
      runRewarded('reroll_draft', function () { rollDraft(); $('btn-reroll').disabled = true; toast(t('rerolled')); Audio.draft(); });
    };
    $('btn-skip-draft').onclick = function () { pickUpgrade(null); };
    $('btn-purge').onclick = function () { runRewarded('emergency_purge', doPurge); };
    $('btn-end-run').onclick = function () { endRun('stuck'); };
    $('btn-double').onclick = function () {
      if (S.summaryDoubled || S.summaryShards <= 0) return;
      runRewarded('double_shards', function () {
        S.summaryDoubled = true; profile.shards += S.summaryShards; saveProfile();
        $('sum-shards').textContent = '+' + S.summaryShards * 2; $('btn-double').disabled = true; toast(t('doubled')); Audio.reward(); updateHud();
      });
    };
    $('btn-again').onclick = function () { startRun(S.mode, 1); };
    $('btn-sum-arsenal').onclick = function () { hide('ov-summary'); openArsenal(); };
    global.addEventListener('resize', function () { resize(); renderTray(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) Audio.setPaused(true); else Audio.setPaused(false); });
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { global.addEventListener(ev, function () { Audio.unlock(); }, { passive: true }); });
  }

  // Debug / promo / QA interface
  global.HexaCore = {
    get state() { return S; },
    get profile() { return profile; },
    CELLS: CELLS, LINES: LINES,
    get hover() { return hover; }, get drag() { return drag; },
    hexToPx: function (q, r) { var p = hexToPx(q, r); var rect = canvas.getBoundingClientRect(); return { x: p.x + rect.left, y: p.y + rect.top }; },
    place: placePiece, rotate: rotatePiece, startRun: startRun, setupStage: setupStage,
    fits: function (slot, q, r) { var p = slot === 'hold' ? S.hold : S.tray[slot]; return p ? fits(S.board, p, q, r) : false; },
    findPlacement: function (slot, preferClear) {
      var p = slot === 'hold' ? S.hold : S.tray[slot];
      if (!p) return null;
      var best = null, bs = -1e9;
      for (var k = 0; k < 6; k++) {
        for (var i = 0; i < CELLS.length; i++) {
          var c = CELLS[i];
          if (!fits(S.board, p, c.q, c.r)) continue;
          var extra = {}, adj = 0;
          p.cells.forEach(function (cc) { var kk = key(c.q + cc[0], c.r + cc[1]); extra[kk] = true; neighborsOf(kk).forEach(function (nk) { if (S.board[nk].fill) adj++; }); });
          var lines = fullLines(S.board, extra).length;
          var sc = (preferClear ? lines * 1000 : lines * 50) + adj * 3 - hexDist(c, { q: 0, r: 0 });
          if (sc > bs) { bs = sc; best = { q: c.q, r: c.r, rot: k, lines: lines }; }
        }
        p.cells = normalize(rotateCells(p.cells));
      }
      // restore rotation to best
      if (best) { for (var j = 0; j < best.rot; j++) p.cells = normalize(rotateCells(p.cells)); }
      renderTray();
      return best;
    },
    openDraft: openDraft, forceStuck: onStuck, endRun: endRun,
    anyMoveAvailable: function () { return anyMoveAvailable(); },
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
      }
      lang = profile.lang === 'zh' ? 'zh' : 'en';
      Audio.setMuted(profile.muted);
      startRun('campaign', 1);
      applyI18n();
      renderTray();
      if (SDK && SDK.gameLoadingFinished) SDK.gameLoadingFinished();
      global.requestAnimationFrame(tick);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
