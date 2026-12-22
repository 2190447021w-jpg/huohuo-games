/* Inkfront: Glyph Defense - content data & localization */
(function (global) {
"use strict";
const Ink = global.Ink = global.Ink || {};

// ---------------- 单位 ----------------
// key 为内部标识；zh/en 为牌面显示文字
const UNITS = {
  dao:   { zh: "刀", en: "BLADE", kind: "base", style: "slash",  range: 150, cd: 0.85, dmg: 16 },
  qiang: { zh: "枪", en: "SPEAR", kind: "base", style: "thrust", range: 240, cd: 1.15, dmg: 24 },
  gong:  { zh: "弓", en: "BOW",   kind: "base", style: "arrow",  range: 440, cd: 1.0,  dmg: 13 },
  qi:    { zh: "骑", en: "CAV",   kind: "base", style: "charge", range: 320, cd: 1.6,  dmg: 22 },
  chang: { zh: "常", en: "DRAGON",  kind: "glyph", style: "thrust", range: 270, cd: 1.3, dmg: 12 },
  shan:  { zh: "山", en: "LANCE",   kind: "glyph", style: "thrust", range: 270, cd: 1.3, dmg: 12 },
  wu:    { zh: "武", en: "AZURE",   kind: "glyph", style: "slash",  range: 210, cd: 1.3, dmg: 13 },
  sheng: { zh: "圣", en: "BLADE",   kind: "glyph", style: "slash",  range: 210, cd: 1.3, dmg: 13 },
  fei:   { zh: "飞", en: "SKY",     kind: "glyph", style: "thrust", range: 260, cd: 1.3, dmg: 12 },
  jiang: { zh: "将", en: "HALBERD", kind: "glyph", style: "thrust", range: 260, cd: 1.3, dmg: 12 },
  wo:    { zh: "卧", en: "STORM",   kind: "glyph", style: "arrow",  range: 300, cd: 1.3, dmg: 11 },
  long:  { zh: "龙", en: "SAGE",    kind: "glyph", style: "arrow",  range: 300, cd: 1.3, dmg: 11 },
  shen:  { zh: "神", en: "STAR",    kind: "glyph", style: "arrow",  range: 320, cd: 1.3, dmg: 12 },
  she:   { zh: "射", en: "ARCHER",  kind: "glyph", style: "arrow",  range: 320, cd: 1.3, dmg: 12 },
  hu:    { zh: "虎", en: "IRON",    kind: "glyph", style: "charge", range: 240, cd: 1.3, dmg: 13 },
  chi:   { zh: "痴", en: "MACE",    kind: "glyph", style: "charge", range: 240, cd: 1.3, dmg: 13 },
  zhao:  { zh: "赵", en: "ZHAO",  kind: "hero", style: "hero", range: 470, cd: 0.7, dmg: 62, color: "#dfeaff" },
  guan:  { zh: "关", en: "GUAN",  kind: "hero", style: "hero", range: 430, cd: 1.0, dmg: 84, color: "#a8f5c0" },
  lvbu:  { zh: "吕", en: "LÜ",    kind: "hero", style: "hero", range: 450, cd: 1.1, dmg: 96, color: "#ffb0a0" },
  liang: { zh: "亮", en: "ZHUGE", kind: "hero", style: "hero", range: 470, cd: 1.3, dmg: 70, color: "#b8d8ff" },
  huang: { zh: "黄", en: "HUANG", kind: "hero", style: "hero", range: 560, cd: 0.9, dmg: 58, color: "#ffe08a" },
  xu:    { zh: "许", en: "XU",    kind: "hero", style: "hero", range: 330, cd: 1.5, dmg: 110, color: "#ffc27a" },
};
const BASE_KEYS = ["dao", "qiang", "gong", "qi"];
const LV_MULT = [0, 1, 2.3, 5.2, 11.5, 25];
const TIER = [
  null,
  { zh: "墨石", en: "INKSTONE", frame: "#3a3530", edge: "#8a8076", glow: "rgba(0,0,0,0)" },
  { zh: "青铜", en: "BRONZE",   frame: "#5b4a2a", edge: "#c09a5e", glow: "rgba(192,154,94,0.45)" },
  { zh: "鎏金", en: "GILDED",   frame: "#7a5a16", edge: "#f0c95a", glow: "rgba(240,201,90,0.7)" },
  { zh: "朱砂", en: "CINNABAR", frame: "#6e140e", edge: "#ee4a36", glow: "rgba(238,74,54,0.75)" },
  { zh: "玄玉", en: "JADE",     frame: "#0f3a30", edge: "#5fe0b0", glow: "rgba(95,224,176,0.8)" },
];
const MAX_LV = 5;

// ---------------- 敌军 ----------------
const ENEMY = {
  foot:    { zh: "墨甲步卒", en: "Ink Footman",  hp: 42,   speed: 23, dmg: 26,  r: 19, reward: 3,  sprite: "infantry", scale: 2.7 },
  shield:  { zh: "墨甲盾兵", en: "Ink Shieldman", hp: 135,  speed: 14, dmg: 44,  r: 22, reward: 6,  sprite: "shield",   scale: 2.7 },
  cavalry: { zh: "墨甲铁骑", en: "Ink Cavalry",  hp: 190,  speed: 31, dmg: 70,  r: 26, reward: 9,  sprite: "cavalry",  scale: 2.9 },
  boss1:   { zh: "镇关墨将", en: "Ink Warden of Hangu",  hp: 2600, speed: 8, dmg: 240, r: 44, reward: 60, sprite: "boss", scale: 2.9, tint: null },
  boss2:   { zh: "虎牢墨帅", en: "Ink Marshal of Hulao", hp: 3200, speed: 9, dmg: 280, r: 46, reward: 80, sprite: "boss", scale: 3.0, tint: "rgba(70,40,140,0.32)" },
  boss3:   { zh: "赤壁墨尊", en: "Ink Sovereign of Redcliff", hp: 3800, speed: 9, dmg: 320, r: 48, reward: 110, sprite: "boss", scale: 3.1, tint: "rgba(190,40,20,0.30)" },
};

// ---------------- 名将 ----------------
const HEROES = [
  { id: "zhao",  a: "chang", b: "shan",  unit: "zhao",  zh: "常山赵子龙", en: "Zhao Yun, Silver Lance",   skillZh: "七进七出 · 银枪横扫", skillEn: "Silver Lance Sweep",   ult: "sweep",    color: "#dfeaff", emblem: "spear" },
  { id: "guan",  a: "wu",    b: "sheng", unit: "guan",  zh: "武圣关云长", en: "Guan Yu, Azure Blade",     skillZh: "青龙偃月斩",         skillEn: "Crescent Moon Slash",  ult: "crescent", color: "#a8f5c0", emblem: "blade" },
  { id: "lvbu",  a: "fei",   b: "jiang", unit: "lvbu",  zh: "飞将吕奉先", en: "Lü Bu, Sky Halberd",       skillZh: "天下无双 · 裂空戟",   skillEn: "Sky-Shattering Halberd", ult: "sky",    color: "#ffb0a0", emblem: "cavalry" },
  { id: "liang", a: "wo",    b: "long",  unit: "liang", zh: "卧龙诸葛亮", en: "Zhuge Liang, Storm Sage",  skillZh: "八阵图 · 风雷齐发",   skillEn: "Eight Trigrams Storm", ult: "trigram",  color: "#b8d8ff", emblem: "banner" },
  { id: "huang", a: "shen",  b: "she",   unit: "huang", zh: "神射黄汉升", en: "Huang Zhong, Star Archer", skillZh: "百步穿杨 · 箭雨",     skillEn: "Starfall Arrow Rain",  ult: "rain",     color: "#ffe08a", emblem: "bow" },
  { id: "xu",    a: "hu",    b: "chi",   unit: "xu",    zh: "虎痴许仲康", en: "Xu Chu, Iron Mace",        skillZh: "虎痴震地 · 山崩",     skillEn: "Earth-Quaking Mace",   ult: "quake",    color: "#ffc27a", emblem: "drum" },
];

// ---------------- 奇谋（18 条，可叠加 3 层） ----------------
// apply 接收 mods；syn 为流派标签
const DECREES = [
  { id: "dao",     syn: "blade", emblem: "blade",   zh: "破军刀势", en: "Rending Blades",   dZh: ["刀兵伤害提升", "刀光范围扩大"], dEn: ["Blade units deal", "more damage"], mZh: "伤害×2", mEn: "DMG ×2", tZh: "刀光更烈", tEn: "Wider arcs", apply: m => { m.dao *= 2; m.slashR += 8; } },
  { id: "hengsao", syn: "blade", emblem: "blade",   zh: "横扫千军", en: "Sweeping Army",    dZh: ["刀气横扫成弧", "同时斩击多名敌军"], dEn: ["Blade arcs sweep", "through several foes"], mZh: "横扫+1", mEn: "Sweep +1", tZh: "刀兵伤害+30%", tEn: "Blade DMG +30%", apply: m => { m.slashR += 16; m.dao *= 1.3; } },
  { id: "xuezhan", syn: "blade", emblem: "blade",   zh: "血战到底", en: "Fight to the End", dZh: ["刀兵每次命中", "有机会连续再斩"], dEn: ["Blade hits may", "strike twice"], mZh: "连斩", mEn: "Double", tZh: "暴击+5%", tEn: "Crit +5%", apply: m => { m.daoDouble += 0.25; m.crit += 0.05; } },
  { id: "liannu",  syn: "bow",   emblem: "bow",     zh: "连珠神射", en: "Pearl Volley",     dZh: ["弓手每次攻击", "射出一箭变两箭"], dEn: ["Archers fire", "one extra arrow"], mZh: "连射+1", mEn: "Arrows +1", tZh: "攻速+30%", tEn: "Rate +30%", apply: m => { m.bowShots += 1; m.bowRate *= 1.3; } },
  { id: "wanyan",  syn: "bow",   emblem: "bow",     zh: "万箭齐发", en: "Arrow Storm",      dZh: ["弓手齐射", "箭矢如雨覆盖敌阵"], dEn: ["Archers loose", "a rain of arrows"], mZh: "连射+2", mEn: "Arrows +2", tZh: "弓手伤害+20%", tEn: "Bow DMG +20%", apply: m => { m.bowShots += 2; m.gong *= 1.2; } },
  { id: "chuan",   syn: "bow",   emblem: "bow",     zh: "穿云裂石", en: "Cloudpiercer",     dZh: ["箭矢贯穿敌身", "命中后继续飞行"], dEn: ["Arrows pierce", "through enemies"], mZh: "贯穿+1", mEn: "Pierce +1", tZh: "暴击伤害+30%", tEn: "Crit DMG +30%", apply: m => { m.arrowPierce += 1; m.critMult += 0.3; } },
  { id: "lihua",   syn: "spear", emblem: "spear",   zh: "梨花枪阵", en: "Pear Blossom Spear", dZh: ["枪兵贯穿敌阵", "一线敌军尽数洞穿"], dEn: ["Spears pierce", "a line of foes"], mZh: "贯穿+2", mEn: "Pierce +2", tZh: "枪兵伤害+60%", tEn: "Spear DMG +60%", apply: m => { m.pierce += 2; m.qiang *= 1.6; } },
  { id: "changban",syn: "spear", emblem: "spear",   zh: "长坂雄风", en: "Changban Valor",   dZh: ["枪兵出枪更快", "枪芒更为凌厉"], dEn: ["Spearmen strike", "faster and harder"], mZh: "攻速×1.35", mEn: "Rate ×1.35", tZh: "枪兵伤害+25%", tEn: "Spear DMG +25%", apply: m => { m.qiangRate *= 1.35; m.qiang *= 1.25; } },
  { id: "huima",   syn: "spear", emblem: "spear",   zh: "回马枪",   en: "Backhand Thrust",  dZh: ["贯穿后的敌军", "受到额外伤害"], dEn: ["Pierced foes take", "rising damage"], mZh: "贯穿递增", mEn: "Rising", tZh: "贯穿+1", tEn: "Pierce +1", apply: m => { m.pierceRamp += 0.2; m.pierce += 1; } },
  { id: "tieqi",   syn: "cav",   emblem: "cavalry", zh: "铁骑踏阵", en: "Iron Cavalry",     dZh: ["骑兵冲锋践踏", "落点周围敌军震退"], dEn: ["Cavalry charges", "trample nearby foes"], mZh: "溅射×2", mEn: "Splash ×2", tZh: "骑兵伤害+50%", tEn: "Cav DMG +50%", apply: m => { m.qi *= 1.5; m.splash *= 1.6; } },
  { id: "fenghuo", syn: "cav",   emblem: "cavalry", zh: "烽火连营", en: "Beacon Camps",     dZh: ["骑兵冲锋更快", "践踏范围扩大"], dEn: ["Cavalry charge", "faster and wider"], mZh: "攻速×1.4", mEn: "Rate ×1.4", tZh: "溅射+30%", tEn: "Splash +30%", apply: m => { m.qiRate *= 1.4; m.splash *= 1.3; } },
  { id: "tujin",   syn: "cav",   emblem: "cavalry", zh: "突击破阵", en: "Shock Assault",    dZh: ["骑兵冲锋", "将敌军向后撞退"], dEn: ["Cavalry impacts", "knock enemies back"], mZh: "震退", mEn: "Knockback", tZh: "骑兵伤害+35%", tEn: "Cav DMG +35%", apply: m => { m.knock += 14; m.qi *= 1.35; } },
  { id: "leigu",   syn: "army",  emblem: "drum",    zh: "擂鼓催阵", en: "War Drums",        dZh: ["提升友军气势", "擂鼓响处士气高涨"], dEn: ["The drums rise,", "the whole army hastens"], mZh: "攻速×1.4", mEn: "Rate ×1.4", tZh: "暴击+10%", tEn: "Crit +10%", apply: m => { m.rate *= 1.4; m.crit += 0.10; } },
  { id: "beishui", syn: "army",  emblem: "banner",  zh: "背水一战", en: "Last Stand",       dZh: ["城门危急之时", "全军死战不退"], dEn: ["With backs to the wall,", "every blow is lethal"], mZh: "暴伤×1.5", mEn: "Crit ×1.5", tZh: "暴击+5%", tEn: "Crit +5%", apply: m => { m.critMult += 1.0; m.crit += 0.05; } },
  { id: "jingu",   syn: "army",  emblem: "drum",    zh: "金鼓齐鸣", en: "Gong and Drum",    dZh: ["全军伤害提升", "鼓声震慑敌胆"], dEn: ["The whole army", "strikes harder"], mZh: "伤害×1.3", mEn: "DMG ×1.3", tZh: "全体伤害+30%", tEn: "All DMG +30%", apply: m => { m.all *= 1.3; } },
  { id: "liangdao",syn: "army",  emblem: "banner",  zh: "粮道畅通", en: "Open Supply Road", dZh: ["粮草源源不断", "征兵花费降低"], dEn: ["Supplies flow in;", "recruits cost less"], mZh: "粮草+", mEn: "Grain +", tZh: "征兵费-2", tEn: "Recruit -2", apply: m => { m.grainRate += 0.5; m.costCut += 2; } },
  { id: "zhaoxian",syn: "hero",  emblem: "banner",  zh: "招贤纳士", en: "Call of Heroes",   dZh: ["四方豪杰来投", "将字出现更频繁"], dEn: ["Hero glyphs appear", "more often"], mZh: "将字+", mEn: "Glyphs +", tZh: "名将伤害+30%", tEn: "Hero DMG +30%", apply: m => { m.heroChance += 0.12; m.hero *= 1.3; } },
  { id: "jiangxing",syn: "hero", emblem: "drum",    zh: "将星闪耀", en: "Star of Command",  dZh: ["名将之威", "名将与大招伤害大增"], dEn: ["Heroes and their", "ultimates surge"], mZh: "名将×1.6", mEn: "Hero ×1.6", tZh: "大招伤害+40%", tEn: "Ultimate +40%", apply: m => { m.hero *= 1.6; m.ult *= 1.4; } },
];
const SYN_NAME = { blade: ["刀势", "Blades"], bow: ["弓弩", "Archery"], spear: ["枪阵", "Spears"], cav: ["铁骑", "Cavalry"], army: ["全军", "Army"], hero: ["名将", "Heroes"] };
const MAX_STACK = 3;

// ---------------- 章节 ----------------
const CHAPTERS = [
  { id: 1, zh: "函谷关", en: "Hangu Pass", subZh: "崤函古道 · 一夫当关", subEn: "The ancient road of Xiao and Han", boss: "boss1", tint: null, mod: null, hpMul: 1, speedMul: 1 },
  { id: 2, zh: "虎牢关", en: "Hulao Pass", subZh: "三英战吕布之地 · 墨骑疾驰", subEn: "Ink cavalry ride faster here", boss: "boss2", tint: "rgba(60,40,120,0.28)", mod: "cavalry", hpMul: 1.15, speedMul: 1.12 },
  { id: 3, zh: "赤壁墨阵", en: "Redcliff Ink Array", subZh: "火烧连营 · 墨焰灼城", subEn: "Burning ink scorches the gate over time", boss: "boss3", tint: "rgba(170,40,20,0.26)", mod: "burn", hpMul: 1.3, speedMul: 1.05 },
];
const WAVES_PER_CHAPTER = 5;

// ---------------- 营地养成（永久，不清零） ----------------
const UPGRADES = [
  { id: "gate",  zh: "城门加固", en: "Gate Reinforcement", dZh: "城门血量 +8%", dEn: "Gate HP +8%", max: 10, base: 40 },
  { id: "grain", zh: "初始粮草", en: "Starting Grain",     dZh: "开局粮草 +12", dEn: "Start with +12 grain", max: 10, base: 30 },
  { id: "rank",  zh: "高阶征兵", en: "Veteran Recruits",   dZh: "征兵有几率直接出二阶（+4%）", dEn: "Chance to recruit tier II (+4%)", max: 8, base: 60 },
  { id: "crit",  zh: "全军暴击", en: "Army Critical",      dZh: "全军暴击率 +2%", dEn: "Army crit chance +2%", max: 10, base: 50 },
  { id: "decree",zh: "奇谋增幅", en: "Decree Amplify",     dZh: "奇谋效果 +5%", dEn: "Decree effects +5%", max: 8, base: 70 },
];
function upgradeCost(u, lv) { return Math.round(u.base * Math.pow(1.55, lv)); }

// ---------------- 每日目标 ----------------
const DAILY_GOALS = [
  { id: "merge",  zh: "本局合成 12 次", en: "Merge 12 times", target: 12, stat: "merges" },
  { id: "hero",   zh: "本局点将 2 次", en: "Summon 2 heroes", target: 2, stat: "heroCombos" },
  { id: "tier",   zh: "合成出朱砂四阶", en: "Reach tier IV", target: 4, stat: "maxMergeLevel" },
  { id: "kill",   zh: "击退 90 名敌军", en: "Defeat 90 enemies", target: 90, stat: "kills" },
  { id: "gate",   zh: "城门血量保持 50% 以上通关", en: "Finish with gate above 50%", target: 0.5, stat: "gateRatio" },
];

// ---------------- 文案 ----------------
const STR = {
  title1: ["墨阵", "INKFRONT"], title2: ["文字守城", "GLYPH DEFENSE"],
  brand1: ["墨阵", "INKFRONT"], brand2: ["文字守城", "GLYPH DEFENSE"],
  campaign: ["战役模式", "CAMPAIGN"], daily: ["每日换图", "DAILY MAP"], endless: ["无尽守城", "ENDLESS"],
  camp: ["营地养成", "WAR CAMP"], codex: ["名将图鉴", "HERO CODEX"],
  campaignSub: ["三关十五波 · 函谷关 / 虎牢关 / 赤壁墨阵", "3 chapters · 15 waves · 3 bosses"],
  dailySub: ["每日一图 · 完成目标额外军功", "One seeded map a day · bonus merit"],
  endlessSub: ["敌军无穷 · 挑战最高纪录", "Endless waves · beat your record"],
  merit: ["军功", "Merit"], best: ["最高纪录", "Best"], waveN: ["波", "Wave"],
  recruit: ["征兵", "Recruit"], grain: ["粮草", "Grain"], speed: ["倍速", "Speed"], sound: ["音律", "Sound"],
  shovel: ["铲子", "Shovel"], on: ["鸣", "On"], off: ["静", "Off"],
  gateHp: ["城门血量", "Gate HP"], back: ["返回", "Back"], menu: ["回营", "Camp"],
  start: ["击鼓开战", "Beat the Drums"], chapterLocked: ["通关前一章解锁", "Clear previous chapter"],
  cleared: ["已克复", "Cleared"], waveCleared: ["击退", "Repelled"], incoming: ["敌军将至", "Enemies approach"],
  bossNear: ["首领亲临", "Boss approaches"], full: ["阵位已满，请先合成", "Board full — merge first"],
  noGrain: ["粮草不足", "Not enough grain"], shovelHint: ["点选一枚字牌移走或搬位", "Tap a tile to lift it, then tap a cell"],
  shovelDrop: ["再点一格放置，点原位移走", "Tap a cell to move, tap again to discard"],
  decreeTitle: ["奇谋三选一", "CHOOSE A DECREE"], decreeSub: ["择一奇谋构筑", "Pick one decree for your build"],
  decreeFoot: ["点选一张奇谋，构筑你的文字军阵", "Tap a card to shape your army"],
  taken: ["已得奇谋", "Decrees"], refresh: ["看广告 · 刷新奇谋", "Ad · Reroll"], takeAll: ["看广告 · 我全都要", "Ad · Take All"],
  refreshFree: ["刷新奇谋", "Reroll"], takeAllFree: ["我全都要", "Take All"],
  supplyFree: ["粮草补给", "Grain Supply"], reviveFree: ["重整旗鼓", "Rally the Gate"], doubleFree: ["军功翻倍", "Double Merit"],
  adSupply: ["看视频 · 粮草补给", "Ad · Grain Supply"], adShovel: ["看视频 · 免费铲子", "Ad · Free Shovel"],
  reviveTitle: ["城门告急", "THE GATE IS FALLING"], revive: ["看视频 · 重整旗鼓", "Ad · Rally the Gate"],
  reviveDesc: ["恢复五成城门血量，并震退全场敌军", "Restore 50% gate HP and knock back all enemies"],
  giveUp: ["认输撤退", "Retreat"], doubleMerit: ["看视频 · 军功翻倍", "Ad · Double Merit"],
  victory: ["大捷", "VICTORY"], defeat: ["城破", "DEFEATED"], again: ["再守一局", "Fight Again"],
  nextChapter: ["进军下一关", "Next Chapter"], kills: ["击退敌军", "Defeated"], merges: ["合成", "Merges"], heroesCalled: ["点将", "Heroes"],
  heroBanner: ["拼字点将", "RUNE FUSION"], heroList: ["拼字点将 · 名将录", "Rune Fusion · Heroes"],
  adjacent: ["相邻解锁", "Fuse adjacent"], unlocked: ["已点将", "Summoned"], locked: ["未解锁", "Locked"],
  times: ["次", "×"], upgrade: ["升级", "Upgrade"], maxed: ["满级", "Max"], level: ["级", "Lv"],
  campNote: ["军功永久保留，不会清零", "Merit is permanent — never wiped"],
  goalTitle: ["今日目标", "Today's Objective"], goalDone: ["目标达成 · 额外军功", "Objective complete · bonus merit"],
  record: ["新纪录", "New Record"], tierUp: ["阶", "Tier"], heroTag: ["名将", "HERO"],
  paused: ["暂停", "Paused"], soundTip: ["", ""], doubled: ["军功已翻倍", "Merit doubled"],
  supplyGot: ["粮草补给 +40", "Grain supply +40"], shovelGot: ["获得一把铲子", "Gained a shovel"],
  chapterClear: ["克复", "secured"], endlessWave: ["坚守", "Held"],
  adBusy: ["视频暂不可用", "Video unavailable"],
};
const CN_NUM = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
function cnNum(n) {
  n = Math.floor(n);
  if (n <= 10) return CN_NUM[n];
  if (n < 20) return "十" + (n % 10 ? CN_NUM[n % 10] : "");
  if (n < 100) return CN_NUM[Math.floor(n / 10)] + "十" + (n % 10 ? CN_NUM[n % 10] : "");
  return String(n).replace(/\d/g, d => CN_NUM[+d]);
}

Ink.DATA = { UNITS, BASE_KEYS, LV_MULT, TIER, MAX_LV, ENEMY, HEROES, DECREES, SYN_NAME, MAX_STACK, CHAPTERS, WAVES_PER_CHAPTER, UPGRADES, upgradeCost, DAILY_GOALS, STR, cnNum };
})(typeof GameGlobal !== "undefined" && GameGlobal ? GameGlobal : (typeof globalThis !== "undefined" ? globalThis : this));
