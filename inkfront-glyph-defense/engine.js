/* Inkfront: Glyph Defense - simulation, rules, progression, save */
(function (global) {
"use strict";
const Ink = global.Ink;
const D = Ink.DATA;
// Platform layer (Ink.P) is defined in main.js, which loads after this file:
// always resolve it at call time, never capture it while this file is loading.
const P = { storageGet(k) { return Ink.P.storageGet(k); }, storageSet(k, v) { return Ink.P.storageSet(k, v); } };
const W = 390, H = 844;
const LANE = { top: 84, left: 26, right: 364 };
const GATE = { y: 392, h: 26 };
const GRID = { x: 24, y: 446, cell: 67, gap: 2, n: 5 };
GRID.w = GRID.n * GRID.cell + (GRID.n - 1) * GRID.gap;
const UI = {
  recruit: { x: 12, y: 802, w: 134, h: 38 },
  shovel: { x: 152, y: 802, w: 72, h: 38 },
  speed: { x: 230, y: 802, w: 72, h: 38 },
  mute: { x: 308, y: 802, w: 70, h: 38 },
  adSupply: { x: 236, y: 52, w: 144, h: 26 },
};
const SAVE_KEY = "inkfront_save_v1";

// ---------------- 工具 ----------------
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const isZh = () => Ink.lang === "zh";
const T = k => { const s = D.STR[k]; return s ? (isZh() ? s[0] : s[1]) : k; };
const num = n => isZh() ? D.cnNum(n) : String(Math.floor(n));
const glyphText = key => { const u = D.UNITS[key]; return isZh() ? u.zh : u.en; };

// ---------------- 存档（永久，不清零） ----------------
const Save = {
  merit: 0, up: { gate: 0, grain: 0, rank: 0, crit: 0, decree: 0 },
  codex: {}, chapterCleared: 0, endlessBest: 0, dailyBest: {}, runs: 0, muted: false,
};
function loadSave() {
  try {
    const raw = P.storageGet(SAVE_KEY);
    if (raw && typeof raw === "object") {
      Object.assign(Save, raw);
      Save.up = Object.assign({ gate: 0, grain: 0, rank: 0, crit: 0, decree: 0 }, raw.up || {});
      Save.codex = raw.codex || {}; Save.dailyBest = raw.dailyBest || {};
    }
  } catch (e) {}
}
function writeSave() { try { P.storageSet(SAVE_KEY, Save); } catch (e) {} }
const upLv = id => Save.up[id] || 0;

// ---------------- 状态 ----------------
const S = {
  scene: "menu", menuPanel: null, // null | chapters | camp | codex
  mode: "campaign", chapter: 1, stageWave: 0, // stageWave = 当前章内已完成波数? 用 wave 表示全局
  t: 0, realT: 0, speed: 1, over: false, victory: false,
  grain: 60, recruitCost: 10, recruits: 0, gateHp: 3000, gateMax: 3000,
  wave: 0, waveTotal: 5, waveState: "intro", waveTimer: 1.2, spawnQueue: [], spawnTimer: 0,
  grid: new Array(25).fill(null),
  enemies: [], shots: [], fx: [], pops: [], floats: [],
  hitstop: 0, shake: 0, shakeAmp: 0, flash: 0, flashColor: "#fff",
  drag: null, modal: null, heroBanner: null, decreeChoices: [], decreesTaken: [], decreesLv: {},
  mods: null, heroPity: 0, rng: Math.random, shovelCount: 1, shovelMode: false, shovelHold: null,
  stats: null, toast: null, reviveUsed: false, doubled: false, meritEarned: 0, goalDone: false,
  daily: null, burnT: 0, adBusy: false, resultT: 0, supplyUsedWave: -1, chapterIntro: 0,
};
function freshMods() {
  return { dao: 1, qiang: 1, gong: 1, qi: 1, all: 1, hero: 1, ult: 1, bowShots: 1, bowRate: 1, rate: 1, qiangRate: 1, qiRate: 1,
    crit: 0.14, critMult: 2.0, pierce: 1, splash: 1, slashR: 34, daoDouble: 0, arrowPierce: 0, pierceRamp: 0, knock: 0,
    grainRate: 0.8, costCut: 0, heroChance: 0.2 };
}
function freshStats() { return { summons: 0, merges: 0, hits: 0, crits: 0, kills: 0, heroCombos: 0, decrees: 0, shots: 0, maxMergeLevel: 1, shovels: 0 }; }

// ---------------- 对象池 ----------------
class Pool { constructor(f, n) { this.free = []; for (let i = 0; i < n; i++) this.free.push(f()); } get() { return this.free.pop() || {}; } put(o) { if (this.free.length < 900) this.free.push(o); } }
const particlePool = new Pool(() => ({}), 600);
const particles = [];
function spawnParticle(x, y, vx, vy, life, size, color, kind, grav) {
  const p = particlePool.get();
  p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.life = life; p.max = life; p.size = size; p.color = color; p.kind = kind || 0; p.rot = rand(0, 6.28); p.vr = rand(-6, 6); p.grav = grav == null ? 60 : grav; p.drag = 0.92;
  particles.push(p);
}
function inkBurst(x, y, n, color, spread, sizeMul) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.283), s = rand(spread * 0.25, spread); spawnParticle(x, y, Math.cos(a) * s, Math.sin(a) * s, rand(0.45, 0.95), rand(2, 7) * (sizeMul || 1), color, Math.random() < 0.3 ? 1 : 0, 40); }
}
function sparkBurst(x, y, n, color, spread) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.283), s = rand(spread * 0.3, spread); spawnParticle(x, y, Math.cos(a) * s, Math.sin(a) * s, rand(0.25, 0.55), rand(1, 2.6), color, 2, 10); }
}

// ---------------- 网格 ----------------
function cellRect(i) { const c = i % 5, r = Math.floor(i / 5); return { x: GRID.x + c * (GRID.cell + GRID.gap), y: GRID.y + r * (GRID.cell + GRID.gap), w: GRID.cell, h: GRID.cell }; }
function cellCenter(i) { const r = cellRect(i); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
function cellAt(x, y) { for (let i = 0; i < 25; i++) { const r = cellRect(i); if (x >= r.x - 1 && x <= r.x + r.w + 1 && y >= r.y - 1 && y <= r.y + r.h + 1) return i; } return -1; }
function neighbors(i) { const c = i % 5, r = Math.floor(i / 5), out = []; if (c > 0) out.push(i - 1); if (c < 4) out.push(i + 1); if (r > 0) out.push(i - 5); if (r < 4) out.push(i + 5); return out; }
function emptyCells() { const o = []; for (let i = 0; i < 25; i++) if (!S.grid[i]) o.push(i); return o; }
function makeUnit(glyph, lv) { return { glyph, lv: lv || 1, cd: rand(0.2, 0.6), anim: 0, born: 0.35, recoil: 0 }; }
const kindOf = key => D.UNITS[key].kind;
function toast(msg) { S.toast = { msg, t: 0 }; }
const sfx = (n, o) => { try { Ink.audio && Ink.audio.sfx(n, o); } catch (e) {} };

// ---------------- 每日种子 ----------------
function todayKey() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function dailyInfo() {
  const key = todayKey(); let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  const r = mulberry(h >>> 0);
  const chapter = 1 + Math.floor(r() * 3);
  const goal = D.DAILY_GOALS[Math.floor(r() * D.DAILY_GOALS.length)];
  return { key, seed: h >>> 0, chapter, goal };
}

// ---------------- 开局 ----------------
function startRun(mode, chapter) {
  S.scene = "battle"; S.menuPanel = null; S.mode = mode;
  S.daily = mode === "daily" ? dailyInfo() : null;
  S.chapter = mode === "daily" ? S.daily.chapter : (chapter || 1);
  S.rng = mode === "daily" ? mulberry(S.daily.seed) : Math.random;
  S.t = 0; S.over = false; S.victory = false; S.speed = S.speed === 2 ? 2 : 1;
  S.grain = 60 + upLv("grain") * 12; S.recruitCost = 10; S.recruits = 0;
  S.gateMax = Math.round(3000 * (1 + upLv("gate") * 0.08)); S.gateHp = S.gateMax;
  S.wave = 0; S.waveTotal = mode === "endless" ? Infinity : D.WAVES_PER_CHAPTER;
  S.waveState = "intro"; S.waveTimer = 1.4;
  S.grid = new Array(25).fill(null);
  S.enemies = []; S.shots = []; S.fx = []; S.pops = []; S.floats = []; particles.length = 0;
  S.hitstop = 0; S.shake = 0; S.flash = 0; S.drag = null; S.modal = null; S.heroBanner = null;
  S.decreeChoices = []; S.decreesTaken = []; S.decreesLv = {}; S.heroPity = 0;
  S.mods = freshMods(); S.mods.crit += upLv("crit") * 0.02;
  S.shovelCount = 1; S.shovelMode = false; S.shovelHold = null;
  S.stats = freshStats(); S.toast = null; S.reviveUsed = false; S.doubled = false; S.meritEarned = 0; S.goalDone = false; S.burnT = 0; S.supplyUsedWave = -1;
  S.resultT = 0; S.paused = false;
  [["dao", 1], ["gong", 1], ["qiang", 1], ["dao", 1], ["gong", 1]].forEach(([g, lv], k) => { S.grid[[6, 8, 12, 16, 18][k]] = makeUnit(g, lv); });
  const ch = D.CHAPTERS[S.chapter - 1];
  S.floats.push({ kind: "banner", text: isZh() ? ch.zh : ch.en, sub: mode === "daily" ? T("daily") + " · " + (isZh() ? S.daily.goal.zh : S.daily.goal.en) : mode === "endless" ? T("endless") : (isZh() ? ch.subZh : ch.subEn), t: 0, dur: 2.2 });
  Ink.sdkGameplay && Ink.sdkGameplay(true);
}
function goMenu() { S.scene = "menu"; S.menuPanel = null; S.modal = null; S.over = false; Ink.sdkGameplay && Ink.sdkGameplay(false); Ink.naturalBreak && Ink.naturalBreak("return_to_menu"); }

// ---------------- 征兵 ----------------
function pickGlyph() {
  const R = S.rng;
  S.heroPity++;
  const pool = [["dao", 24], ["qiang", 22], ["gong", 24], ["qi", 18]];
  const heroChance = Math.min(0.6, (S.heroPity >= 4 ? 0.45 : S.mods.heroChance));
  if (R() < heroChance) {
    S.heroPity = 0;
    const onBoard = new Set(S.grid.filter(Boolean).map(u => u.glyph));
    const want = [];
    for (const h of D.HEROES) {
      if (onBoard.has(h.a) && !onBoard.has(h.b)) want.push(h.b);
      if (onBoard.has(h.b) && !onBoard.has(h.a)) want.push(h.a);
    }
    if (want.length && R() < 0.7) return want[Math.floor(R() * want.length)];
    const all = []; for (const h of D.HEROES) all.push(h.a, h.b);
    return all[Math.floor(R() * all.length)];
  }
  let total = pool.reduce((a, b) => a + b[1], 0), r = R() * total;
  for (const [g, w] of pool) { r -= w; if (r <= 0) return g; }
  return "dao";
}
function recruitCostNow() { return Math.max(4, S.recruitCost - S.mods.costCut); }
function recruit() {
  if (S.scene !== "battle" || S.modal || S.over || S.heroBanner) return false;
  if (S.shovelMode) { S.shovelMode = false; S.shovelHold = null; }
  const empties = emptyCells();
  if (!empties.length) { toast(T("full")); sfx("deny"); return false; }
  const cost = recruitCostNow();
  if (S.grain < cost) { toast(T("noGrain")); sfx("deny"); return false; }
  S.grain -= cost; S.recruits++;
  S.recruitCost = Math.min(18, 10 + Math.floor(S.recruits / 5) * 2);
  const i = empties[Math.floor(S.rng() * empties.length)];
  const glyph = pickGlyph();
  const lv = D.UNITS[glyph].kind === "base" && S.rng() < upLv("rank") * 0.04 ? 2 : 1;
  S.grid[i] = makeUnit(glyph, lv);
  const c = cellCenter(i);
  inkBurst(c.x, c.y, 16, "rgba(25,22,20,0.75)", 120, 1);
  sparkBurst(c.x, c.y, 6, "rgba(230,200,130,0.9)", 90);
  S.fx.push({ kind: "ring", x: c.x, y: c.y, t: 0, dur: 0.4, r0: 6, r1: 40, color: "rgba(40,34,28,0.8)", lw: 3 });
  sfx("brush");
  S.stats.summons++;
  checkHeroCombos();
  return true;
}

// ---------------- 铲子 ----------------
function toggleShovel() {
  if (S.scene !== "battle" || S.modal || S.over) return;
  if (S.shovelMode) { S.shovelMode = false; S.shovelHold = null; return; }
  if (S.shovelCount <= 0) { requestAd("shovel"); return; }
  S.shovelMode = true; S.shovelHold = null; toast(T("shovelHint")); sfx("click");
}
function shovelTap(i) {
  if (i < 0) return;
  if (S.shovelHold == null) {
    if (!S.grid[i]) return;
    S.shovelHold = i; toast(T("shovelDrop")); sfx("click"); return;
  }
  if (i === S.shovelHold) { // 移走
    const c = cellCenter(i); S.grid[i] = null;
    inkBurst(c.x, c.y, 22, "rgba(90,70,40,0.8)", 140, 1.1); sfx("kill");
  } else { // 搬位 / 交换
    const a = S.grid[S.shovelHold]; S.grid[S.shovelHold] = S.grid[i]; S.grid[i] = a; sfx("place");
  }
  S.shovelCount--; S.stats.shovels++; S.shovelMode = false; S.shovelHold = null;
  checkHeroCombos();
}

// ---------------- 合成 / 移动 ----------------
function canMerge(a, b) { return a && b && a.glyph === b.glyph && a.lv === b.lv && a.lv < D.MAX_LV && kindOf(a.glyph) !== "hero" && kindOf(a.glyph) !== "glyph"; }
function isHeroMate(a, b) { return a && b && D.HEROES.some(p => (p.a === a.glyph && p.b === b.glyph) || (p.b === a.glyph && p.a === b.glyph)); }
function dropOn(from, to) {
  if (to < 0 || to === from) return;
  const a = S.grid[from], b = S.grid[to];
  if (!a) return;
  if (!b) { S.grid[to] = a; S.grid[from] = null; sfx("place"); checkHeroCombos(); return; }
  if (canMerge(a, b)) { S.grid[from] = null; mergeInto(to, b); checkHeroCombos(); return; }
  if (isHeroMate(a, b)) { S.grid[to] = a; S.grid[from] = b; sfx("place"); checkHeroCombos(); return; }
  S.grid[to] = a; S.grid[from] = b; sfx("place"); checkHeroCombos();
}
function mergeInto(i, u) {
  u.lv++; u.born = 0.3; u.anim = 0.3;
  const c = cellCenter(i);
  const tier = D.TIER[u.lv];
  inkBurst(c.x, c.y, 34 + u.lv * 8, "rgba(18,16,14,0.85)", 170 + u.lv * 30, 1.2);
  sparkBurst(c.x, c.y, 18 + u.lv * 6, u.lv >= 4 ? "rgba(255,110,80,0.95)" : "rgba(255,214,120,0.95)", 200);
  S.fx.push({ kind: "shock", x: c.x, y: c.y, t: 0, dur: 0.55, r0: 8, r1: 70 + u.lv * 18, color: u.lv >= 5 ? "rgba(95,224,176,0.95)" : u.lv >= 4 ? "rgba(240,80,60,0.9)" : "rgba(255,210,110,0.95)", lw: 5 });
  S.fx.push({ kind: "shock", x: c.x, y: c.y, t: -0.08, dur: 0.6, r0: 4, r1: 50 + u.lv * 12, color: "rgba(20,18,16,0.7)", lw: 8 });
  const label = isZh() ? tier.zh + " · " + D.cnNum(u.lv) + "阶" : tier.en + " · T" + u.lv;
  S.fx.push({ kind: "glyph", x: c.x, y: c.y - 44, t: 0, dur: 1.0, text: label, color: tier.edge });
  S.hitstop = Math.max(S.hitstop, 0.05);
  addShake(5 + u.lv * 1.5);
  sfx("merge", { level: u.lv });
  S.stats.merges++; S.stats.maxMergeLevel = Math.max(S.stats.maxMergeLevel, u.lv);
  S.grain += 2 * u.lv;
}

// ---------------- 拼字点将 ----------------
function checkHeroCombos() {
  for (let i = 0; i < 25; i++) {
    const u = S.grid[i]; if (!u) continue;
    for (const p of D.HEROES) {
      if (u.glyph !== p.a && u.glyph !== p.b) continue;
      for (const j of neighbors(i)) {
        const v = S.grid[j]; if (!v) continue;
        if ((u.glyph === p.a && v.glyph === p.b) || (u.glyph === p.b && v.glyph === p.a)) { triggerHero(i, j, p); return; }
      }
    }
  }
}
function triggerHero(i, j, p) {
  const lv = Math.max(S.grid[i].lv, S.grid[j].lv, 3);
  S.grid[i] = makeUnit(p.unit, Math.min(D.MAX_LV, lv)); S.grid[i].born = 0.5;
  S.grid[j] = null;
  const c = cellCenter(i);
  S.heroBanner = { t: 0, dur: 2.6, pair: p, fired: false, cell: i };
  S.stats.heroCombos++;
  Save.codex[p.id] = (Save.codex[p.id] || 0) + 1; writeSave();
  sfx("seal");
  setTimeout(() => sfx("hero"), 380);
  inkBurst(c.x, c.y, 40, "rgba(150,20,16,0.8)", 220, 1.4);
  addShake(6);
}
function ultDamage(mult) {
  const scale = 1 + 0.35 * globalWaveIndex();
  return 400 * mult * scale * S.mods.ult * S.mods.hero * decreeAmp();
}
function hitAll(dmg, color, filter) {
  for (const e of S.enemies) {
    if (e.dead) continue; if (filter && !filter(e)) continue;
    damageEnemy(e, Math.round(dmg * (isBoss(e) ? 1.1 : 1) * rand(0.9, 1.1)), true, color);
    inkBurst(e.x, e.y, 8, "rgba(20,18,16,0.8)", 150, 1.2);
  }
}
function fireHeroUltimate(b) {
  const p = b.pair, c = cellCenter(b.cell);
  S.hitstop = 0.07; addShake(14); S.flash = 0.35; S.flashColor = p.color;
  switch (p.ult) {
    case "sweep":
      for (let k = 0; k < 3; k++) S.fx.push({ kind: "sweep", t: -k * 0.16, dur: 0.55, y: LANE.top + 40 + k * 90, color: p.color });
      hitAll(ultDamage(1.0), p.color); break;
    case "crescent":
      S.fx.push({ kind: "crescent", t: 0, dur: 0.9, color: p.color });
      hitAll(ultDamage(1.15), p.color); break;
    case "sky":
      S.fx.push({ kind: "sky", t: 0, dur: 0.8 });
      hitAll(ultDamage(1.3), p.color); break;
    case "trigram":
      S.fx.push({ kind: "trigram", t: 0, dur: 1.4, x: W / 2, y: 235 });
      hitAll(ultDamage(0.9), p.color);
      for (const e of S.enemies) if (!e.dead) e.slow = 3;
      break;
    case "rain":
      for (let k = 0; k < 26; k++) S.fx.push({ kind: "rain", t: -k * 0.035, dur: 0.6, x: rand(LANE.left, LANE.right), y: rand(LANE.top, GATE.y - 20) });
      hitAll(ultDamage(1.05), p.color); break;
    case "quake":
      S.fx.push({ kind: "quake", t: 0, dur: 0.9 });
      hitAll(ultDamage(1.2), p.color);
      for (const e of S.enemies) if (!e.dead) e.y = Math.max(LANE.top - 10, e.y - 70);
      addShake(18); break;
  }
}

// ---------------- 波次 ----------------
const isBoss = e => e.type.indexOf("boss") === 0;
function globalWaveIndex() { // 难度刻度
  if (S.mode === "campaign") return (S.chapter - 1) * 5 + S.wave;
  if (S.mode === "daily") return 3 + S.wave;
  return S.wave + 2;
}
function buildWave(n) {
  const q = [];
  const push = (type, count, gap) => { for (let k = 0; k < count; k++) q.push({ type, gap }); };
  const ch = D.CHAPTERS[S.chapter - 1];
  const cav = S.chapter >= 2 || S.mode === "endless";
  const g = globalWaveIndex();
  const foot = 9 + Math.min(12, g * 1);
  if (n === 1 && S.mode !== "endless") push("foot", 10, 0.72);
  else if (n < 5 || S.mode === "endless" && n % 5 !== 0) {
    push("foot", foot, Math.max(0.3, 0.6 - g * 0.015));
    if (n >= 2 || g >= 3) push("shield", 3 + Math.floor(g / 2), 0.8);
    if (cav && (n >= 3 || g >= 5)) push("cavalry", 2 + Math.floor(g / 3), 1.0);
  } else {
    push("foot", foot, 0.4); push("shield", 5 + Math.floor(g / 3), 0.7);
    if (cav) push("cavalry", 3, 0.9);
    let boss = ch.boss;
    if (S.mode === "endless") boss = ["boss1", "boss2", "boss3"][(Math.floor(n / 5) - 1) % 3];
    q.push({ type: boss, gap: 1.2 });
    push("foot", 8, 0.45);
  }
  if (S.mode === "endless" && n % 5 === 0 && n > 5) { /* already boss */ }
  return q;
}
function startWave(n) {
  S.wave = n; S.spawnQueue = buildWave(n); S.spawnTimer = 0.3; S.waveState = "spawning";
  const boss = S.spawnQueue.some(s => s.type.indexOf("boss") === 0);
  S.floats.push({ kind: "banner", text: isZh() ? "第" + D.cnNum(n) + "波" : "Wave " + n, sub: boss ? T("bossNear") : T("incoming"), t: 0, dur: 1.8 });
  sfx("drum", { pitch: boss ? 0.75 : 0.9 });
}
function spawnEnemy(type) {
  const d = D.ENEMY[type];
  const ch = D.CHAPTERS[S.chapter - 1];
  const g = globalWaveIndex();
  const scale = (1 + (g - 1) * 0.48) * ch.hpMul * (S.mode === "endless" ? 1 + S.wave * 0.06 : 1);
  const x = rand(LANE.left + d.r, LANE.right - d.r);
  let speed = d.speed * 1.35 * ch.speedMul * rand(0.92, 1.08);
  if (ch.mod === "cavalry" && type === "cavalry") speed *= 1.2;
  S.enemies.push({ type, x, y: LANE.top - 10 + rand(-8, 8), hp: d.hp * scale, max: d.hp * scale, speed, r: d.r, dmg: d.dmg, dead: false, hit: 0, wob: rand(0, 6.28), atk: 0, seed: Math.random() * 100, spawnT: 0.4, slow: 0 });
  if (type.indexOf("boss") === 0) { sfx("boss"); addShake(8); }
}
function damageEnemy(e, dmg, crit, color) {
  if (e.dead) return;
  if (e.type === "shield") dmg *= 0.8;
  e.hp -= dmg; e.hit = 0.12;
  S.stats.hits++; if (crit) S.stats.crits++;
  let px0 = e.x + rand(-10, 10), py0 = e.y - e.r - 6;
  for (let k = 0; k < 6; k++) { if (!S.pops.some(q => !q.small && Math.abs(q.x - px0) < 34 && Math.abs(q.y - py0) < 17)) break; py0 -= 18; px0 += (k % 2 ? 14 : -14); }
  const txt = (crit ? (isZh() ? "暴击" : "CRIT ") : "") + Math.round(dmg);
  S.pops.push({ x: px0, y: py0, vy: -40, t: 0, dur: crit ? 0.95 : 0.7, text: txt, crit, color: color || (crit ? "#ffd45a" : "#f4ead6") });
  if (e.hp <= 0) {
    e.dead = true; S.stats.kills++;
    const rw = D.ENEMY[e.type].reward; S.grain += rw;
    inkBurst(e.x, e.y, isBoss(e) ? 70 : 16, "rgba(16,14,12,0.85)", isBoss(e) ? 260 : 110, isBoss(e) ? 1.8 : 1);
    S.fx.push({ kind: "inkdeath", x: e.x, y: e.y, t: 0, dur: 0.6, r: e.r });
    let ry = e.y + e.r * 0.6 + 4; for (let k = 0; k < 5; k++) { if (!S.pops.some(q => q.small && Math.abs(q.x - e.x) < 40 && Math.abs(q.y - ry) < 13)) break; ry += 13; }
    S.pops.push({ x: e.x + rand(-4, 4), y: ry, vy: -18, t: 0, dur: 0.8, text: (isZh() ? "粮草＋" + D.cnNum(rw) : "+" + rw), crit: false, color: "#e8c878", small: true });
    if (isBoss(e)) { addShake(12); S.hitstop = 0.07; sfx("drum", { pitch: 0.7 }); }
  }
}
function addShake(a) { S.shakeAmp = Math.min(18, S.shakeAmp + a); S.shake = 1; }
const decreeAmp = () => 1 + upLv("decree") * 0.05;

// ---------------- 战斗 ----------------
function unitDamage(u) {
  const d = D.UNITS[u.glyph]; let m = D.LV_MULT[Math.min(D.MAX_LV, u.lv)];
  const M = S.mods;
  if (d.kind === "hero") m *= M.hero * 1.0;
  else {
    if (u.glyph === "dao") m *= M.dao;
    if (u.glyph === "qiang") m *= M.qiang;
    if (u.glyph === "gong") m *= M.gong;
    if (u.glyph === "qi") m *= M.qi;
  }
  return d.dmg * m * M.all * decreeAmp();
}
function unitCd(u) {
  const d = D.UNITS[u.glyph]; const M = S.mods;
  let cd = d.cd / M.rate;
  if (u.glyph === "gong" || d.style === "arrow") cd /= M.bowRate;
  if (u.glyph === "qiang") cd /= M.qiangRate;
  if (u.glyph === "qi") cd /= M.qiRate;
  return cd;
}
function pickTarget(u, cx, cy) {
  const range = D.UNITS[u.glyph].range + (u.lv - 1) * 12;
  let best = null, by = -1e9;
  for (const e of S.enemies) {
    if (e.dead) continue;
    const dist = Math.hypot(e.x - cx, e.y - cy);
    if (dist > range + e.r) continue;
    if (e.y > by) { by = e.y; best = e; }
  }
  return best;
}
function updateCombat(dt) {
  for (let i = 0; i < 25; i++) {
    const u = S.grid[i]; if (!u) continue;
    u.born = Math.max(0, u.born - dt * 2); u.recoil = Math.max(0, u.recoil - dt * 4);
    if (S.drag && S.drag.from === i && S.drag.moved) continue;
    const c = cellCenter(i);
    u.cd -= dt;
    if (u.cd > 0) continue;
    const tgt = pickTarget(u, c.x, c.y - 30);
    if (!tgt) { u.cd = 0.1; continue; }
    u.cd = unitCd(u); u.recoil = 1;
    fire(u, c, tgt);
  }
}
function rollCrit() { return Math.random() < S.mods.crit; }
function fire(u, c, tgt) {
  const d = D.UNITS[u.glyph]; const dmg = unitDamage(u); const M = S.mods;
  S.stats.shots++;
  const sx = c.x, sy = c.y - 18;
  let style = d.style;
  if (d.kind === "hero") style = { zhao: "spear", guan: "slash", lvbu: "spear", liang: "arrow", huang: "arrow", xu: "charge" }[u.glyph];
  const hero = d.kind === "hero" ? u.glyph : null;
  switch (style) {
    case "arrow": {
      let n = M.bowShots + (u.lv >= 3 ? 1 : 0) + (hero === "huang" ? 3 : 0) + (hero === "liang" ? 1 : 0);
      const targets = [tgt];
      if (n > 1) { for (const e of S.enemies) { if (targets.length >= n) break; if (!e.dead && e !== tgt && Math.hypot(e.x - c.x, e.y - c.y) < d.range + 40) targets.push(e); } }
      for (let k = 0; k < n; k++) { const t = targets[k % targets.length]; S.shots.push({ kind: "arrow", x: sx, y: sy, tx: t.x + (k >= targets.length ? rand(-10, 10) : 0), ty: t.y, target: t, speed: 520, dmg, lv: u.lv, trail: [], hero, pierce: M.arrowPierce, hitSet: [] }); }
      sfx("bow"); break; }
    case "slash": {
      S.shots.push({ kind: "slash", x: sx, y: sy, tx: tgt.x, ty: tgt.y, target: tgt, speed: 380, dmg, lv: u.lv, trail: [], hero, big: hero === "guan", dbl: !hero && Math.random() < M.daoDouble });
      sfx("slash"); break; }
    case "thrust": case "spear": {
      S.shots.push({ kind: "spear", x: sx, y: sy, tx: tgt.x, ty: tgt.y, target: tgt, speed: hero ? 780 : 640, dmg, lv: u.lv, trail: [], pierce: M.pierce + (u.lv >= 3 ? 1 : 0) + (hero ? 3 : 0), hitSet: [], hero });
      sfx("thrust"); break; }
    case "charge": {
      S.shots.push({ kind: "charge", x: sx, y: sy, tx: tgt.x, ty: tgt.y, target: tgt, speed: 420, dmg, lv: u.lv, trail: [], hero, big: hero === "xu" });
      sfx("hoof"); break; }
  }
}
function nearestEnemy(x, y, r) { let b = null, bd = r; for (const e of S.enemies) { if (e.dead) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; b = e; } } return b; }
function updateShots(dt) {
  const M = S.mods;
  for (const s of S.shots) {
    if (s.dead) continue;
    let tx = s.tx, ty = s.ty;
    if (s.target && !s.target.dead && s.kind !== "spear" && !(s.kind === "arrow" && s.pierce > 0)) { tx = s.tx = s.target.x; ty = s.ty = s.target.y; }
    const dx = tx - s.x, dy = ty - s.y, dist = Math.hypot(dx, dy) || 0.001;
    const step = s.speed * dt;
    s.ang = Math.atan2(dy, dx);
    s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > 9) s.trail.shift();
    if (s.kind === "spear" || (s.kind === "arrow" && s.pierce > 0)) {
      if (s.vx == null) { s.vx = dx / dist * s.speed; s.vy = dy / dist * s.speed; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      for (const e of S.enemies) {
        if (e.dead || s.hitSet.includes(e)) continue;
        if (Math.hypot(e.x - s.x, e.y - s.y) < e.r + 8) {
          const idx = s.hitSet.length;
          s.hitSet.push(e); onHit(e, s.dmg * (idx > 0 ? Math.max(0.4, 0.7 + M.pierceRamp * idx) : 1), s);
          const lim = s.kind === "spear" ? s.pierce : s.pierce;
          if (idx + 1 > lim) { s.dead = true; break; }
        }
      }
      if (s.y < LANE.top - 50 || s.x < -20 || s.x > W + 20) s.dead = true;
      continue;
    }
    if (dist <= step + 6) {
      s.x = tx; s.y = ty; s.dead = true;
      const t = s.target && !s.target.dead ? s.target : nearestEnemy(tx, ty, 26);
      if (s.kind === "charge" || s.kind === "slash") {
        const rad = (s.kind === "charge" ? 46 * M.splash : M.slashR) + s.lv * 3 + (s.big ? 30 : 0);
        for (const e of S.enemies) { if (e.dead) continue; if (Math.hypot(e.x - tx, e.y - ty) < rad + e.r * 0.5) { onHit(e, s.dmg * (e === t ? 1 : 0.6), s); if (s.kind === "charge" && M.knock > 0 && !isBoss(e)) e.y = Math.max(LANE.top - 10, e.y - M.knock); } }
        S.fx.push({ kind: s.kind === "charge" ? "stomp" : "arc", x: tx, y: ty, t: 0, dur: 0.32, r: rad, ang: s.ang || 0, hero: s.hero });
        if (s.dbl && t && !t.dead) { onHit(t, s.dmg * 0.8, s); S.fx.push({ kind: "arc", x: tx, y: ty, t: -0.1, dur: 0.32, r: rad * 0.8, ang: (s.ang || 0) + 2, hero: null }); }
      } else {
        if (t) onHit(t, s.dmg, s);
        S.fx.push({ kind: "spark", x: tx, y: ty, t: 0, dur: 0.2 });
      }
      continue;
    }
    s.x += dx / dist * step; s.y += dy / dist * step;
  }
  S.shots = S.shots.filter(s => !s.dead);
}
function onHit(e, dmg, s) {
  const crit = rollCrit();
  const d = dmg * (crit ? S.mods.critMult : 1) * rand(0.92, 1.08);
  const col = s.hero ? D.UNITS[s.hero].color : null;
  damageEnemy(e, d, crit, col);
  sparkBurst(e.x, e.y, crit ? 10 : 4, crit ? "rgba(255,214,110,0.95)" : "rgba(255,230,180,0.8)", crit ? 150 : 90);
  if (crit) { S.hitstop = Math.max(S.hitstop, 0.045); addShake(2.5); sfx("crit"); }
  else sfx("hit");
}
function hurtGate(amount) {
  S.gateHp = Math.max(0, S.gateHp - amount);
  if (S.gateHp <= 0) onGateDown();
}
function onGateDown() {
  if (S.over || (S.modal && S.modal.kind === "revive")) return;
  if (!S.reviveUsed) { S.modal = { kind: "revive", t: 0 }; S.drag = null; sfx("gate"); return; }
  endRun(false);
}
function updateEnemies(dt) {
  for (const e of S.enemies) {
    if (e.dead) continue;
    e.hit = Math.max(0, e.hit - dt); e.wob += dt * 6; e.spawnT = Math.max(0, e.spawnT - dt);
    if (e.slow > 0) e.slow -= dt;
    const stopY = GATE.y - e.r * 0.55 - 2;
    if (e.y < stopY) { e.y += e.speed * dt * (e.slow > 0 ? 0.5 : 1); e.x += Math.sin(e.wob * 0.5 + e.seed) * 4 * dt; }
    else {
      e.atk -= dt;
      if (e.atk <= 0) {
        e.atk = isBoss(e) ? 2.2 : 1.4;
        S.fx.push({ kind: "gatehit", x: e.x, y: GATE.y, t: 0, dur: 0.4 });
        addShake(isBoss(e) ? 8 : 3); sfx("gate");
        hurtGate(e.dmg * (1 + globalWaveIndex() * 0.06));
      }
    }
  }
  const es = S.enemies;
  for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) {
    const a = es[i], b = es[j]; const dx = b.x - a.x, dy = b.y - a.y; const min = (a.r + b.r) * 1.25;
    const d = Math.hypot(dx, dy);
    if (d > 0.01 && d < min) { const push = (min - d) / 2 * Math.min(1, dt * 8); const nx = dx / d, ny = dy / d; a.x -= nx * push; b.x += nx * push; a.y -= ny * push * 0.6; b.y += ny * push * 0.6; }
  }
  for (const e of es) e.x = clamp(e.x, LANE.left + e.r * 0.6, LANE.right - e.r * 0.6);
  S.enemies = S.enemies.filter(e => !e.dead);
  const ch = D.CHAPTERS[S.chapter - 1];
  if (ch.mod === "burn" && S.wave > 0 && !S.over) {
    S.burnT += dt;
    if (S.burnT >= 2) { S.burnT = 0; S.fx.push({ kind: "gatehit", x: rand(30, 360), y: GATE.y, t: 0, dur: 0.4 }); hurtGate(S.gateMax * 0.006); }
  }
}

// ---------------- 三选一 ----------------
function rollDecrees() {
  const pool = D.DECREES.filter(d => (S.decreesLv[d.id] || 0) < D.MAX_STACK);
  const src = (pool.length >= 3 ? pool : D.DECREES).slice();
  for (let i = src.length - 1; i > 0; i--) { const j = Math.floor(S.rng() * (i + 1)); [src[i], src[j]] = [src[j], src[i]]; }
  S.decreeChoices = src.slice(0, 3);
}
function openDecree() {
  if (S.modal || S.over) return;
  rollDecrees();
  S.modal = { kind: "decree", t: 0, picked: -1, pickT: 0, all: false };
  sfx("decree");
}
function decreeCardRect(k) { const w = 112, h = 330, gap = 10; const x0 = (W - (w * 3 + gap * 2)) / 2; return { x: x0 + k * (w + gap), y: 172, w, h }; }
function applyDecree(d) { d.apply(S.mods); S.decreesLv[d.id] = (S.decreesLv[d.id] || 0) + 1; S.decreesTaken.push(d.id); S.stats.decrees++; }
function pickDecree(k) {
  if (!S.modal || S.modal.kind !== "decree" || S.modal.picked >= 0) return;
  const d = S.decreeChoices[k]; if (!d) return;
  S.modal.picked = k; S.modal.pickT = 0;
  applyDecree(d);
  sfx("pick");
}
function takeAllDecrees() {
  if (!S.modal || S.modal.kind !== "decree" || S.modal.picked >= 0) return;
  for (const d of S.decreeChoices) applyDecree(d);
  S.modal.picked = 0; S.modal.all = true; S.modal.pickT = 0; sfx("pick");
}
function closeDecree() {
  S.modal = null;
  if (S.wave < S.waveTotal) startWave(S.wave + 1); else endRun(true);
}

// ---------------- 结算 ----------------
function goalProgress() {
  if (!S.daily) return 0;
  const g = S.daily.goal;
  if (g.stat === "gateRatio") return S.victory && S.gateHp / S.gateMax >= g.target ? 1 : 0;
  return Math.min(1, (S.stats[g.stat] || 0) / g.target);
}
function endRun(victory) {
  if (S.over) return;
  S.over = true; S.victory = victory; S.modal = null; S.resultT = 0; S.drag = null;
  const wavesCleared = victory ? S.wave : Math.max(0, S.wave - 1);
  let merit = 20 + wavesCleared * 12 + S.stats.kills * 0.4 + S.stats.heroCombos * 15 + (victory ? 40 : 0);
  if (S.mode === "campaign") merit *= 1 + (S.chapter - 1) * 0.25;
  if (S.mode === "daily" && goalProgress() >= 1) { S.goalDone = true; merit += 60; }
  S.meritEarned = Math.round(merit);
  Save.merit += S.meritEarned; Save.runs++;
  if (S.mode === "campaign" && victory) Save.chapterCleared = Math.max(Save.chapterCleared, S.chapter);
  if (S.mode === "endless") { S.newRecord = wavesCleared > Save.endlessBest; Save.endlessBest = Math.max(Save.endlessBest, wavesCleared); }
  if (S.mode === "daily") { const k = S.daily.key; Save.dailyBest[k] = Math.max(Save.dailyBest[k] || 0, wavesCleared); }
  writeSave();
  sfx(victory ? "hero" : "fail");
  Ink.sdkGameplay && Ink.sdkGameplay(false);
  Ink.naturalBreak && Ink.naturalBreak(S.mode === "campaign" && victory ? "chapter_result" : "run_end");
}
function wavesClearedNow() { return S.victory ? S.wave : Math.max(0, S.wave - 1); }

// ---------------- 激励视频（5 个自愿节点） ----------------
const AD_LOG = [];
function requestAd(kind) {
  if (S.adBusy) return;
  S.adBusy = true;
  AD_LOG.push(kind);
  Promise.resolve().then(() => Ink.showRewarded(kind)).then(ok => {
    S.adBusy = false;
    if (!ok) { toast(T("adBusy")); return; }
    grantAd(kind);
  }).catch(() => { S.adBusy = false; });
}
function grantAd(kind) {
  switch (kind) {
    case "supply": S.grain += 40; S.supplyUsedWave = S.wave; toast(T("supplyGot")); sfx("pick"); break;
    case "shovel": S.shovelCount++; toast(T("shovelGot")); sfx("pick"); break;
    case "refresh": if (S.modal && S.modal.kind === "decree") { rollDecrees(); S.modal.t = 0.1; sfx("decree"); } break;
    case "all": takeAllDecrees(); break;
    case "revive":
      S.reviveUsed = true; S.modal = null; S.gateHp = Math.max(S.gateHp, S.gateMax * 0.5);
      for (const e of S.enemies) if (!e.dead) { e.y = Math.max(LANE.top - 10, e.y - (isBoss(e) ? 90 : 170)); damageEnemy(e, e.max * 0.15, false, "#ffe0a0"); }
      S.fx.push({ kind: "shock", x: W / 2, y: GATE.y, t: 0, dur: 0.8, r0: 10, r1: 380, color: "rgba(255,220,140,0.95)", lw: 8 });
      addShake(16); sfx("hero"); break;
    case "double":
      if (S.over && !S.doubled) { S.doubled = true; Save.merit += S.meritEarned; S.meritEarned *= 2; writeSave(); toast(T("doubled")); sfx("pick"); } break;
  }
}

// ---------------- 营地 ----------------
function buyUpgrade(id) {
  const u = D.UPGRADES.find(x => x.id === id); if (!u) return false;
  const lv = upLv(id); if (lv >= u.max) return false;
  const cost = D.upgradeCost(u, lv); if (Save.merit < cost) { sfx("deny"); return false; }
  Save.merit -= cost; Save.up[id] = lv + 1; writeSave(); sfx("merge", { level: lv + 1 }); return true;
}

// ---------------- 更新 ----------------
function update(rdt) {
  S.realT += rdt;
  if (S.toast) { S.toast.t += rdt; if (S.toast.t > 1.6) S.toast = null; }
  if (S.scene !== "battle") return;
  if (S.over) S.resultT += rdt;
  if (S.modal) {
    S.modal.t += rdt;
    if (S.modal.kind === "decree" && S.modal.picked >= 0) { S.modal.pickT += rdt; if (S.modal.pickT > 0.55) closeDecree(); }
  }
  if (S.heroBanner) {
    const b = S.heroBanner; b.t += rdt;
    if (!b.fired && b.t > 0.75) { b.fired = true; fireHeroUltimate(b); }
    if (b.t > b.dur) S.heroBanner = null;
  }
  let dt = rdt * S.speed;
  if (S.hitstop > 0) { S.hitstop -= rdt; dt *= 0.05; }
  const simBlocked = S.modal || S.over || (S.heroBanner && S.heroBanner.t < 1.6);
  if (!simBlocked) {
    S.t += dt;
    if (S.waveState === "intro") { S.waveTimer -= dt; if (S.waveTimer <= 0) startWave(1); }
    else if (S.waveState === "spawning") {
      S.spawnTimer -= dt;
      if (S.spawnTimer <= 0 && S.spawnQueue.length) { const s = S.spawnQueue.shift(); spawnEnemy(s.type); S.spawnTimer = s.gap; }
      if (!S.spawnQueue.length) S.waveState = "fighting";
    } else if (S.waveState === "fighting") {
      if (!S.enemies.length) {
        S.waveState = "cleared";
        const bonus = 12 + S.wave * 3;
        S.grain += bonus;
        S.floats.push({ kind: "banner", text: (isZh() ? "第" + D.cnNum(S.wave) + "波 " : "Wave " + S.wave + " ") + T("waveCleared"), sub: (isZh() ? "粮草＋" + D.cnNum(bonus) : "Grain +" + bonus), t: 0, dur: 1.5 });
        S.decreeAt = S.realT + 0.9;
      }
    } else if (S.waveState === "cleared") {
      if (S.realT >= S.decreeAt && !S.heroBanner) {
        S.waveState = "decree";
        if (S.wave < S.waveTotal) openDecree(); else endRun(true);
      }
    }
    updateEnemies(dt);
    updateCombat(dt);
    updateShots(dt);
    S.grain += dt * S.mods.grainRate;
  }
  const vdt = S.hitstop > 0 ? rdt * 0.1 : rdt;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= vdt; if (p.life <= 0) { particles.splice(i, 1); particlePool.put(p); continue; }
    p.vy += p.grav * vdt; p.vx *= Math.pow(p.drag, vdt * 60); p.vy *= Math.pow(p.drag, vdt * 60);
    p.x += p.vx * vdt; p.y += p.vy * vdt; p.rot += p.vr * vdt;
  }
  for (const f of S.fx) f.t += vdt;
  S.fx = S.fx.filter(f => f.t < f.dur);
  for (const p of S.pops) { p.x = clamp(p.x, 34, W - 34); p.y = Math.max(p.y, 64); p.t += vdt; p.y += p.vy * vdt; p.vy *= Math.pow(0.92, vdt * 60); }
  S.pops = S.pops.filter(p => p.t < p.dur);
  for (const f of S.floats) f.t += rdt;
  S.floats = S.floats.filter(f => f.t < f.dur);
  if (S.shake > 0) { S.shake -= rdt * 3.2; if (S.shake <= 0) { S.shake = 0; S.shakeAmp = 0; } }
  if (S.flash > 0) S.flash -= rdt * 1.2;
}

Ink.E = { W, H, LANE, GATE, GRID, UI, S, Save, particles, rand, irand, clamp, lerp, easeOut, mulberry, isZh, T, num, glyphText,
  cellRect, cellCenter, cellAt, neighbors, emptyCells, makeUnit, kindOf, toast, loadSave, writeSave, upLv, startRun, goMenu,
  recruit, recruitCostNow, toggleShovel, shovelTap, canMerge, isHeroMate, dropOn, checkHeroCombos, triggerHero, update, isBoss,
  decreeCardRect, pickDecree, requestAd, grantAd, buyUpgrade, endRun, dailyInfo, goalProgress, wavesClearedNow, AD_LOG, globalWaveIndex,
  debug: {} };
})(typeof GameGlobal !== "undefined" && GameGlobal ? GameGlobal : (typeof globalThis !== "undefined" ? globalThis : this));
