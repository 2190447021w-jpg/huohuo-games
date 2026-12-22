/* Inkfront: Glyph Defense - canvas rendering (ink-wash style) */
(function (global) {
"use strict";
const Ink = global.Ink;
const D = Ink.DATA, E = Ink.E, S = E.S;
const { W, H, LANE, GATE, GRID, UI } = E;
const { rand, clamp, lerp, easeOut, mulberry, isZh, T, cellRect, cellCenter, cellAt } = E;
let IMG = null;
const px = (n, fam, w) => (w ? w + " " : "") + n + "px " + fam;
const BRUSH_CN = '"InkBrush","Noto Serif CJK SC","Songti SC",serif';
const LATIN = '"InkLatin","Noto Serif",Georgia,serif';
let BRUSH = BRUSH_CN;
const SERIF = '"InkSerif","Noto Serif CJK SC","Songti SC",serif';
let ctx = null, paperNoise = null, vignette = null;
const chapterBg = {};

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function text(g, str, x, y, font, fill, align, baseline, stroke, sw) {
  str = String(str);
  g.font = font; g.textAlign = align || "center"; g.textBaseline = baseline || "middle";
  if (stroke) { g.lineJoin = "round"; g.lineWidth = sw || 3; g.strokeStyle = stroke; g.strokeText(str, x, y); }
  g.fillStyle = fill; g.fillText(str, x, y);
}
// 自动缩小以适配宽度
function fitText(g, str, x, y, size, fam, fill, maxW, align, stroke, sw, weight) {
  let s = size; g.font = px(s, fam, weight);
  while (s > 8 && g.measureText(String(str)).width > maxW) { s -= 1; g.font = px(s, fam, weight); }
  text(g, str, x, y, px(s, fam, weight), fill, align, "middle", stroke, sw);
}
function drawSeal(g, x, y, s, ch, rot) {
  g.save(); g.translate(x, y); g.rotate(rot || -0.06);
  g.fillStyle = "#a3211a"; rr(g, -s / 2, -s / 2, s, s, s * 0.12); g.fill();
  g.strokeStyle = "rgba(255,220,200,0.55)"; g.lineWidth = Math.max(1, s * 0.05); rr(g, -s * 0.4, -s * 0.4, s * 0.8, s * 0.8, s * 0.06); g.stroke();
  fitText(g, ch, 0, s * 0.04, s * 0.62, BRUSH, "#f6e6d2", s * 0.8);
  g.globalCompositeOperation = "destination-out"; const r = mulberry(3);
  for (let i = 0; i < 10; i++) { g.globalAlpha = 0.25; g.beginPath(); g.arc((r() - 0.5) * s, (r() - 0.5) * s, r() * s * 0.06, 0, 6.28); g.fill(); }
  g.restore();
}
function panel(g, r, radius) {
  g.save();
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 8; g.shadowOffsetY = 3;
  const pg = g.createLinearGradient(r.x, r.y, r.x, r.y + r.h); pg.addColorStop(0, "#3e3124"); pg.addColorStop(0.5, "#2a211a"); pg.addColorStop(1, "#1a140f");
  g.fillStyle = pg; rr(g, r.x, r.y, r.w, r.h, radius || 6); g.fill(); g.shadowColor = "transparent";
  const eg = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h); eg.addColorStop(0, "#e0be74"); eg.addColorStop(0.5, "#7a5a2a"); eg.addColorStop(1, "#d0aa62");
  g.strokeStyle = eg; g.lineWidth = 2; rr(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, (radius || 6) - 1); g.stroke();
  g.restore();
}
function redButton(g, r, label, size, enabled) {
  g.save(); if (enabled === false) g.globalAlpha = 0.5;
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 8; g.shadowOffsetY = 3;
  const bg = g.createLinearGradient(r.x, r.y, r.x, r.y + r.h); bg.addColorStop(0, "#a5281c"); bg.addColorStop(1, "#6e140e");
  g.fillStyle = bg; rr(g, r.x, r.y, r.w, r.h, 6); g.fill(); g.shadowColor = "transparent";
  g.strokeStyle = "#e0b86a"; g.lineWidth = 2; rr(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 5); g.stroke();
  fitText(g, label, r.x + r.w / 2, r.y + r.h / 2 + 1, size || 22, BRUSH, "#f8ecd2", r.w - 16);
  g.restore();
}
const noAdNet = () => !!(Ink.noAdNetwork && Ink.noAdNetwork());
function adButton(g, r, label, enabled) {
  g.save(); if (enabled === false) g.globalAlpha = 0.45;
  g.fillStyle = "rgba(16,12,9,0.9)"; rr(g, r.x, r.y, r.w, r.h, r.h / 2); g.fill();
  g.strokeStyle = "#d8b46a"; g.lineWidth = 1.5; rr(g, r.x, r.y, r.w, r.h, r.h / 2); g.stroke();
  // 小播放三角
  const cx = r.x + 16, cy = r.y + r.h / 2;
  g.fillStyle = "#f0d28a"; g.beginPath(); g.moveTo(cx - 4, cy - 6); g.lineTo(cx + 6, cy); g.lineTo(cx - 4, cy + 6); g.closePath(); g.fill();
  fitText(g, label, r.x + 26 + (r.w - 32) / 2, cy + 1, Math.min(14, r.h * 0.45), SERIF, "#f4e2b8", r.w - 34, "center", null, 0, 700);
  g.restore();
}

// ---------------- 背景 ----------------
function bgForChapter(ch) {
  if (!IMG.bg) return null;
  if (ch <= 1) return IMG.bg;
  if (chapterBg[ch]) return chapterBg[ch];
  const c = Ink.P.makeCanvas(IMG.bg.width, IMG.bg.height); const g = c.getContext("2d");
  g.drawImage(IMG.bg, 0, 0);
  g.globalCompositeOperation = "source-atop";
  const tint = D.CHAPTERS[ch - 1].tint;
  if (tint) { g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); }
  if (ch === 2) { g.fillStyle = "rgba(20,20,40,0.18)"; g.fillRect(0, 0, c.width, c.height); }
  g.globalCompositeOperation = "source-over";
  if (ch === 3) { // 赤壁：墨焰火星
    const r = mulberry(33);
    for (let i = 0; i < 90; i++) { const x = r() * c.width, y = r() * c.height * 0.75; g.fillStyle = "rgba(255," + Math.floor(90 + r() * 90) + ",40," + (0.25 + r() * 0.5).toFixed(2) + ")"; g.beginPath(); g.arc(x, y, 1 + r() * 2.2, 0, 6.28); g.fill(); }
  }
  chapterBg[ch] = c; return c;
}
function drawBackground(g, ch) {
  const im = bgForChapter(ch || 1);
  if (im) {
    const sc = Math.max(W / im.width, H / im.height);
    const dw = im.width * sc, dh = im.height * sc;
    g.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else { g.fillStyle = "#cdbf9f"; g.fillRect(0, 0, W, H); }
  const lg = g.createLinearGradient(0, 50, 0, GATE.y + 30);
  lg.addColorStop(0, "rgba(20,16,12,0.05)"); lg.addColorStop(0.55, "rgba(20,16,12,0.22)"); lg.addColorStop(1, "rgba(20,16,12,0.40)");
  g.fillStyle = lg; g.fillRect(0, 50, W, GATE.y - 20);
  if (!vignette) {
    vignette = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    vignette.addColorStop(0, "rgba(0,0,0,0)"); vignette.addColorStop(1, "rgba(0,0,0,0.55)");
  }
  g.fillStyle = vignette; g.fillRect(0, 0, W, H);
}

// ---------------- 精绘敌军 ----------------
const tintCache = {};
function tintedSprite(img, key, tint) {
  if (!tint) return img;
  const k = key + tint; if (tintCache[k]) return tintCache[k];
  const c = Ink.P.makeCanvas(img.width, img.height); const g = c.getContext("2d");
  g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height);
  tintCache[k] = c; return c;
}
function drawEnemy(g, e) {
  const d = D.ENEMY[e.type], r = e.r, bob = Math.sin(e.wob) * 1.6;
  const img0 = d.sprite === "cavalry" ? IMG.enemyCavalry : IMG[d.sprite];
  g.save(); g.translate(e.x, e.y + bob);
  g.globalAlpha = e.spawnT > 0 ? 1 - e.spawnT / 0.4 : 1;
  const halo = g.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.0);
  halo.addColorStop(0, "rgba(12,10,8,0.40)"); halo.addColorStop(0.6, "rgba(12,10,8,0.18)"); halo.addColorStop(1, "rgba(12,10,8,0)");
  g.fillStyle = halo; g.beginPath(); g.arc(0, 0, r * 2.0, 0, 6.28); g.fill();
  g.fillStyle = "rgba(10,8,6,0.36)"; g.beginPath(); g.ellipse(0, r * 0.98, r * 1.2, r * 0.36, 0, 0, 6.28); g.fill();
  if (img0) {
    const img = tintedSprite(img0, "enemy_" + d.sprite, d.tint);
    const size = r * d.scale;
    const lean = Math.sin(e.wob * 0.5) * 0.03;
    g.rotate(lean);
    if (e.hit > 0) { g.shadowColor = "rgba(255,230,190,0.95)"; g.shadowBlur = 16; }
    // 朝向：贴图默认面向左，右侧敌军镜像
    if (e.x > W / 2 + 40) g.scale(-1, 1);
    g.drawImage(img, -size / 2, -size * 0.56, size, size);
    if (e.hit > 0) { g.globalCompositeOperation = "lighter"; g.globalAlpha *= e.hit / 0.12 * 0.55; g.drawImage(img, -size / 2, -size * 0.56, size, size); }
  } else {
    g.fillStyle = "#14110f"; g.beginPath(); g.arc(0, 0, r, 0, 6.28); g.fill();
  }
  g.restore();
  // 血条
  if (e.hp < e.max) {
    const bw = E.isBoss(e) ? r * 2.2 : r * 1.7, bh = E.isBoss(e) ? 6 : 4;
    const bx = e.x - bw / 2, by = e.y - r * (E.isBoss(e) ? 1.55 : 1.45) - 6;
    g.fillStyle = "rgba(8,6,5,0.75)"; g.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    g.fillStyle = E.isBoss(e) ? "#d8a23a" : "#b8302a"; g.fillRect(bx, by, bw * clamp(e.hp / e.max, 0, 1), bh);
  }
  if (E.isBoss(e)) {
    const nm = isZh() ? d.zh : d.en;
    text(g, nm, e.x, e.y - r * 1.55 - 20, px(isZh() ? 16 : 12, BRUSH), "#f0d28a", "center", "middle", "rgba(0,0,0,0.85)", 3);
  }
}

// ---------------- 字牌 ----------------
const tileCache = {};
function tileSprite(lv, hero) {
  const key = lv + (hero ? "h" : "");
  if (tileCache[key]) return tileCache[key];
  const s = GRID.cell, pad = 10;
  const c = Ink.P.makeCanvas((s + pad * 2) * 2, (s + pad * 2) * 2); const g = c.getContext("2d"); g.scale(2, 2);
  const tier = D.TIER[Math.min(5, Math.max(1, lv))];
  const x = pad, y = pad, w = s, h = s;
  g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 8; g.shadowOffsetY = 3;
  const fg = g.createLinearGradient(x, y, x, y + h); fg.addColorStop(0, "#2a2521"); fg.addColorStop(1, "#15120f");
  g.fillStyle = fg; rr(g, x, y, w, h, 7); g.fill(); g.shadowColor = "transparent";
  const eg = g.createLinearGradient(x, y, x + w, y + h); eg.addColorStop(0, tier.edge); eg.addColorStop(0.5, tier.frame); eg.addColorStop(1, tier.edge);
  g.strokeStyle = eg; g.lineWidth = 3.5; rr(g, x + 1.5, y + 1.5, w - 3, h - 3, 6); g.stroke();
  g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 1; rr(g, x + 4, y + 4, w - 8, h - 8, 4); g.stroke();
  const pg = g.createLinearGradient(x, y, x, y + h); pg.addColorStop(0, "#ece0c2"); pg.addColorStop(1, "#d6c39e");
  g.fillStyle = pg; rr(g, x + 6, y + 6, w - 12, h - 12, 3); g.fill();
  g.save(); rr(g, x + 6, y + 6, w - 12, h - 12, 3); g.clip(); g.globalAlpha = 0.35; if (paperNoise) g.drawImage(paperNoise, x, y, w, h);
  const r = mulberry(lv * 17 + 5); g.globalAlpha = 0.12; g.fillStyle = "#6b5a3e";
  for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x + r() * w, y + r() * h, 6 + r() * 10, 3 + r() * 6, r() * 3, 0, 6.28); g.fill(); }
  g.restore();
  g.strokeStyle = tier.edge; g.lineWidth = 1.4;
  const cs = 7; [[x + 4, y + 4, 1, 1], [x + w - 4, y + 4, -1, 1], [x + 4, y + h - 4, 1, -1], [x + w - 4, y + h - 4, -1, -1]].forEach(([cx, cy, dx, dy]) => { g.beginPath(); g.moveTo(cx + dx * cs, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * cs); g.stroke(); });
  tileCache[key] = { c, pad };
  return tileCache[key];
}
function drawTile(g, i, u, opt) {
  opt = opt || {};
  const r = cellRect(i);
  if (!u) {
    g.save(); g.fillStyle = "rgba(12,10,8,0.42)"; rr(g, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 6); g.fill();
    g.strokeStyle = "rgba(190,160,110,0.18)"; g.lineWidth = 1; rr(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 5); g.stroke(); g.restore();
    return;
  }
  const kind = E.kindOf(u.glyph);
  const hero = kind === "hero", isGlyph = kind === "glyph";
  const spr = tileSprite(hero ? 4 : u.lv, hero || isGlyph);
  const scale = (u.born > 0 ? 1 + Math.sin(u.born * Math.PI) * 0.18 : 1) * (opt.scale || 1) * (u.recoil > 0 ? 1 - u.recoil * 0.06 : 1);
  const cx = r.x + r.w / 2 + (opt.dx || 0), cy = r.y + r.h / 2 + (opt.dy || 0) - (u.recoil > 0 ? u.recoil * 3 : 0);
  g.save(); g.translate(cx, cy); g.scale(scale, scale);
  if (opt.alpha != null) g.globalAlpha = opt.alpha;
  if (u.lv >= 3 || hero) { g.shadowColor = hero ? "rgba(255,90,60,0.9)" : D.TIER[u.lv].glow; g.shadowBlur = hero ? 22 : 14; }
  g.drawImage(spr.c, -r.w / 2 - spr.pad, -r.h / 2 - spr.pad, r.w + spr.pad * 2, r.h + spr.pad * 2);
  g.shadowBlur = 0;
  if (hero) { g.strokeStyle = "rgba(200,50,30,0.9)"; g.lineWidth = 2; rr(g, -r.w / 2 + 4, -r.h / 2 + 4, r.w - 8, r.h - 8, 4); g.stroke(); }
  if (isGlyph) { g.strokeStyle = "rgba(170,30,24,0.85)"; g.lineWidth = 1.5; g.setLineDash([4, 3]); rr(g, -r.w / 2 + 5, -r.h / 2 + 5, r.w - 10, r.h - 10, 3); g.stroke(); g.setLineDash([]); }
  const inkColor = hero ? "#8e1a12" : isGlyph ? "#7a1a14" : "#17130f";
  g.save();
  if (u.lv >= 3 || hero) { g.shadowColor = hero ? "rgba(200,40,30,0.6)" : "rgba(190,140,40,0.55)"; g.shadowBlur = 6; }
  const label = E.glyphText(u.glyph);
  if (isZh()) text(g, label, 0, 3, px(Math.round(r.w * 0.62), BRUSH), inkColor);
  else fitText(g, label, 0, 2, Math.round(r.w * (label.length > 5 ? 0.27 : 0.32)), BRUSH, inkColor, r.w - 16);
  g.restore();
  if (!hero) {
    const tier = D.TIER[u.lv];
    g.fillStyle = tier.frame; rr(g, r.w / 2 - 20, r.h / 2 - 17, 15, 12, 2); g.fill();
    text(g, isZh() ? D.cnNum(u.lv) : String(u.lv), r.w / 2 - 12.5, r.h / 2 - 10.5, px(10, SERIF, 700), "#f4e6c8");
  } else {
    g.fillStyle = "#8e1a12"; rr(g, -r.w / 2 + 6, r.h / 2 - 18, isZh() ? 24 : 28, 12, 2); g.fill();
    fitText(g, T("heroTag"), -r.w / 2 + (isZh() ? 18 : 20), r.h / 2 - 11.5, 9, SERIF, "#f8e6c8", 26, "center", null, 0, 700);
  }
  if (isGlyph) { g.fillStyle = "rgba(160,30,24,0.85)"; g.fillRect(-r.w / 2 + 8, r.h / 2 - 16, 7, 7); }
  if (S.shovelMode && S.shovelHold === i && opt.dx == null) { g.strokeStyle = "#ffe08a"; g.lineWidth = 3; g.setLineDash([5, 3]); rr(g, -r.w / 2, -r.h / 2, r.w, r.h, 6); g.stroke(); g.setLineDash([]); }
  g.restore();
}

// ---------------- 城墙 / 顶栏 ----------------
function drawGate(g) {
  const y = GATE.y, h = GATE.h;
  const wg = g.createLinearGradient(0, y, 0, y + h);
  wg.addColorStop(0, "#4a433b"); wg.addColorStop(0.25, "#6a6157"); wg.addColorStop(0.6, "#3a342e"); wg.addColorStop(1, "#1e1a17");
  g.fillStyle = wg; g.fillRect(0, y, W, h);
  g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 1;
  for (let x = 0; x < W; x += 26) { g.beginPath(); g.moveTo(x, y + 9); g.lineTo(x + 26, y + 9); g.moveTo(x + 13, y + 9); g.lineTo(x + 13, y + 18); g.moveTo(x, y + 18); g.lineTo(x + 26, y + 18); g.stroke(); }
  g.fillStyle = "#5a524a"; for (let x = 2; x < W; x += 22) g.fillRect(x, y - 6, 13, 7);
  g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, y, W, 2);
  g.fillStyle = "#2a2420"; rr(g, W / 2 - 34, y - 2, 68, h + 2, 2); g.fill();
  g.fillStyle = "#0c0a08"; g.beginPath(); g.moveTo(W / 2 - 14, y + h); g.lineTo(W / 2 - 14, y + 11); g.arc(W / 2, y + 11, 14, Math.PI, 0); g.lineTo(W / 2 + 14, y + h); g.closePath(); g.fill();
  const by = y + h + 4, bx = 92, bw = 206;
  g.fillStyle = "rgba(10,8,6,0.78)"; rr(g, bx - 2, by - 1, bw + 4, 12, 3); g.fill();
  const ratio = clamp(S.gateHp / S.gateMax, 0, 1);
  g.fillStyle = ratio < 0.3 ? "#e04a34" : "#b82c22"; rr(g, bx, by + 1, Math.max(2, bw * ratio), 8, 2); g.fill();
  text(g, Math.ceil(S.gateHp) + " / " + S.gateMax, bx + bw / 2, by + 5.5, px(9, SERIF, 700), "#f6ead2");
  text(g, T("gateHp"), 14, by + 5, px(12, isZh() ? BRUSH : SERIF, 700), "#f0dcc0", "left", "middle", "rgba(0,0,0,0.8)", 3);
  const ch = D.CHAPTERS[S.chapter - 1];
  const right = S.wave ? (isZh() ? "第" + D.cnNum(S.wave) + "波" : "Wave " + S.wave) : "";
  text(g, right, W - 14, by + 5, px(12, isZh() ? BRUSH : SERIF, 700), "#e0b86a", "right", "middle", "rgba(0,0,0,0.8)", 3);
  // 章节名（城墙左上）
  text(g, (isZh() ? ch.zh : ch.en) + (S.mode === "endless" ? " · " + T("endless") : S.mode === "daily" ? " · " + T("daily") : ""), 14, y - 14, px(13, isZh() ? BRUSH : SERIF, 700), "#f0dcc0", "left", "middle", "rgba(0,0,0,0.8)", 3);
}
function headerTitle(g, x, y) {
  if (isZh()) {
    text(g, "墨阵", x, y, px(26, BRUSH), "#f1e4c8", "left", "middle");
    text(g, "文字守城", x + 56, y + 2, px(16, BRUSH), "#c8a45c", "left", "middle");
    drawSeal(g, x + 126, y + 1, 18, "守", -0.05);
  } else {
    text(g, "INKFRONT", x, y, px(22, BRUSH), "#f1e4c8", "left", "middle");
    text(g, "GLYPH DEFENSE", x + 100, y + 2, px(12, SERIF, 700), "#c8a45c", "left", "middle");
    drawSeal(g, x + 196, y + 1, 18, "守", -0.05);
  }
}
function drawTopBar(g) {
  const tg = g.createLinearGradient(0, 0, 0, 50); tg.addColorStop(0, "rgba(12,10,8,0.92)"); tg.addColorStop(1, "rgba(12,10,8,0.45)");
  g.fillStyle = tg; g.fillRect(0, 0, W, 50);
  g.strokeStyle = "rgba(200,164,92,0.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 49.5); g.lineTo(W, 49.5); g.stroke();
  headerTitle(g, 16, 26);
  const total = S.waveTotal === Infinity ? "∞" : (isZh() ? D.cnNum(S.waveTotal) : String(S.waveTotal));
  const wv = S.wave ? (isZh() ? "第" + D.cnNum(S.wave) + "波 / 共" + total + "波" : "Wave " + S.wave + " / " + total) : T("incoming");
  text(g, wv, W - 14, 19, px(isZh() ? 14 : 13, SERIF, 700), "#f1e4c8", "right", "middle");
  text(g, T("grain") + " " + Math.floor(S.grain), W - 14, 38, px(13, SERIF, 700), "#e8c878", "right", "middle");
  // 返回按钮
  panel(g, BACK_BTN, 5);
  fitText(g, "‹ " + T("menu"), BACK_BTN.x + BACK_BTN.w / 2, BACK_BTN.y + BACK_BTN.h / 2, 12, SERIF, "#e8d6ae", BACK_BTN.w - 6, "center", null, 0, 700);
}
const BACK_BTN = { x: 10, y: 52, w: 62, h: 24 };

function drawGridBoard(g) {
  const x = GRID.x - 8, y = GRID.y - 8, w = GRID.w + 16, h = GRID.w + 16;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 14; g.shadowOffsetY = 4;
  const bg = g.createLinearGradient(x, y, x, y + h); bg.addColorStop(0, "#2c2722"); bg.addColorStop(1, "#171412");
  g.fillStyle = bg; rr(g, x, y, w, h, 8); g.fill(); g.shadowColor = "transparent";
  const eg = g.createLinearGradient(x, y, x + w, y + h); eg.addColorStop(0, "#d8b46a"); eg.addColorStop(0.5, "#7a5a2a"); eg.addColorStop(1, "#c8a45c");
  g.strokeStyle = eg; g.lineWidth = 3; rr(g, x + 1.5, y + 1.5, w - 3, h - 3, 7); g.stroke();
  g.restore();
  for (let i = 0; i < 25; i++) {
    if (S.drag && S.drag.from === i && S.drag.moved) { drawTile(g, i, null); continue; }
    drawTile(g, i, S.grid[i]);
  }
  if (S.drag && S.drag.moved) {
    const from = S.drag.from, a = S.grid[from];
    for (let i = 0; i < 25; i++) {
      if (i === from || !a) continue;
      const b = S.grid[i]; const r = cellRect(i);
      if (E.canMerge(a, b)) { g.save(); g.strokeStyle = "rgba(255,214,110,0.95)"; g.lineWidth = 2.5; g.shadowColor = "rgba(255,214,110,0.9)"; g.shadowBlur = 10; rr(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6); g.stroke(); g.restore(); }
      else if (E.isHeroMate(a, b)) { g.save(); g.strokeStyle = "rgba(235,64,44,0.95)"; g.lineWidth = 2.5; g.shadowColor = "rgba(235,64,44,0.9)"; g.shadowBlur = 10; rr(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6); g.stroke(); g.restore(); }
    }
    const to = cellAt(S.drag.x, S.drag.y);
    if (to >= 0 && to !== from) { const r = cellRect(to); g.strokeStyle = "rgba(240,230,200,0.8)"; g.lineWidth = 2; rr(g, r.x, r.y, r.w, r.h, 6); g.stroke(); }
  }
  if (S.shovelMode) {
    g.save(); g.strokeStyle = "rgba(255,224,138," + (0.55 + Math.sin(S.realT * 6) * 0.3) + ")"; g.lineWidth = 3; rr(g, x - 2, y - 2, w + 4, h + 4, 9); g.stroke(); g.restore();
  }
}

// ---------------- 投射物 / 特效 ----------------
function drawShots(g) {
  for (const s of S.shots) {
    g.save();
    const heroCol = s.hero ? D.UNITS[s.hero].color : null;
    if (s.kind === "arrow") {
      g.globalCompositeOperation = "lighter";
      for (let k = 1; k < s.trail.length; k++) { const a = k / s.trail.length; g.strokeStyle = heroCol || "rgba(255,214,120," + (a * 0.7).toFixed(2) + ")"; g.globalAlpha = heroCol ? a * 0.7 : 1; g.lineWidth = 1 + a * 2; g.beginPath(); g.moveTo(s.trail[k - 1].x, s.trail[k - 1].y); g.lineTo(s.trail[k].x, s.trail[k].y); g.stroke(); }
      g.globalAlpha = 1;
      g.translate(s.x, s.y); g.rotate(s.ang || 0);
      g.fillStyle = "#f6e2a8"; g.fillRect(-12, -1.2, 20, 2.4);
      g.fillStyle = "#fff6d8"; g.beginPath(); g.moveTo(12, 0); g.lineTo(5, -3); g.lineTo(5, 3); g.closePath(); g.fill();
    } else if (s.kind === "spear") {
      g.globalCompositeOperation = "lighter";
      g.translate(s.x, s.y); g.rotate(s.ang != null ? s.ang : Math.atan2(s.vy || -1, s.vx || 0));
      const len = 34 + s.lv * 6 + (s.hero ? 20 : 0);
      const grd = g.createLinearGradient(-len, 0, 8, 0); grd.addColorStop(0, "rgba(200,220,255,0)"); grd.addColorStop(1, heroCol || "rgba(230,240,255,0.95)");
      g.fillStyle = grd; g.beginPath(); g.moveTo(-len, 0); g.lineTo(0, -3.5 - s.lv * 0.5); g.lineTo(10, 0); g.lineTo(0, 3.5 + s.lv * 0.5); g.closePath(); g.fill();
    } else if (s.kind === "slash") {
      g.globalCompositeOperation = "lighter";
      for (let k = 1; k < s.trail.length; k++) { const a = k / s.trail.length; g.strokeStyle = heroCol || "rgba(255,110,70," + (a * 0.6).toFixed(2) + ")"; g.lineWidth = 2 + a * 4; g.beginPath(); g.moveTo(s.trail[k - 1].x, s.trail[k - 1].y); g.lineTo(s.trail[k].x, s.trail[k].y); g.stroke(); }
      g.translate(s.x, s.y); g.rotate((s.ang || 0) + Math.PI / 2);
      g.strokeStyle = heroCol || (s.lv >= 4 ? "rgba(255,120,80,0.95)" : "rgba(255,230,200,0.95)"); g.lineWidth = 4 + s.lv; g.shadowColor = heroCol || "#ff7040"; g.shadowBlur = 12;
      const rr2 = 12 + s.lv * 4 + (s.big ? 14 : 0);
      g.beginPath(); g.arc(0, 0, rr2, -1.1, 1.1); g.stroke();
    } else if (s.kind === "charge") {
      g.globalCompositeOperation = "lighter";
      for (let k = 1; k < s.trail.length; k++) { const a = k / s.trail.length; g.strokeStyle = "rgba(240,200,110," + (a * 0.6).toFixed(2) + ")"; g.lineWidth = 3 + a * 6; g.beginPath(); g.moveTo(s.trail[k - 1].x, s.trail[k - 1].y); g.lineTo(s.trail[k].x, s.trail[k].y); g.stroke(); }
      g.fillStyle = heroCol || "rgba(255,220,140,0.9)"; g.beginPath(); g.arc(s.x, s.y, 6 + s.lv, 0, 6.28); g.fill();
    }
    g.restore();
  }
}
function drawFx(g) {
  for (const f of S.fx) {
    if (f.t < 0) continue;
    const t = clamp(f.t / f.dur, 0, 1);
    g.save();
    switch (f.kind) {
      case "ring": case "shock": {
        const r = lerp(f.r0, f.r1, easeOut(t));
        g.globalAlpha = 1 - t; g.strokeStyle = f.color; g.lineWidth = f.lw * (1 - t) + 0.5;
        g.beginPath(); g.arc(f.x, f.y, r, 0, 6.28); g.stroke(); break; }
      case "glyph": {
        g.globalAlpha = t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1;
        fitText(g, f.text, f.x, f.y - easeOut(t) * 26, isZh() ? 18 : 14, BRUSH, f.color, 150, "center", "rgba(10,8,6,0.9)", 4); break; }
      case "inkdeath": {
        g.globalAlpha = (1 - t) * 0.6; g.fillStyle = "#0e0c0a"; g.beginPath(); g.ellipse(f.x, f.y + 4, f.r * (0.8 + t * 1.2), f.r * (0.3 + t * 0.4), 0, 0, 6.28); g.fill(); break; }
      case "arc": {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t;
        g.translate(f.x, f.y); g.rotate(f.ang + t * 1.2);
        const hc = f.hero ? D.UNITS[f.hero].color : null;
        g.strokeStyle = hc || (f.r > 60 ? "rgba(255,140,60,0.95)" : "rgba(255,90,60,0.95)"); g.lineWidth = 5 * (1 - t) + 1; g.shadowColor = hc || "#ff5030"; g.shadowBlur = 14;
        g.beginPath(); g.arc(0, 0, f.r * (0.6 + t * 0.5), -1.2, 1.2); g.stroke(); break; }
      case "stomp": {
        g.globalAlpha = 1 - t; g.strokeStyle = "rgba(240,200,110,0.9)"; g.lineWidth = 4 * (1 - t) + 1;
        g.beginPath(); g.ellipse(f.x, f.y, f.r * (0.5 + t * 0.7), f.r * (0.25 + t * 0.35), 0, 0, 6.28); g.stroke();
        g.globalAlpha = (1 - t) * 0.5; g.fillStyle = "#1a1612"; g.beginPath(); g.ellipse(f.x, f.y, f.r * 0.6, f.r * 0.3, 0, 0, 6.28); g.fill(); break; }
      case "spark": {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t; g.fillStyle = "#ffe6a0"; g.beginPath(); g.arc(f.x, f.y, 6 * (1 - t) + 1, 0, 6.28); g.fill(); break; }
      case "gatehit": {
        g.globalAlpha = (1 - t) * 0.8; g.fillStyle = "#c8322a"; g.beginPath(); g.ellipse(f.x, f.y + 4, 18 + t * 10, 6, 0, 0, 6.28); g.fill(); break; }
      case "sweep": {
        const p = easeOut(t);
        g.globalCompositeOperation = "lighter";
        const x = lerp(-80, W + 80, p);
        const grd = g.createLinearGradient(x - 160, 0, x, 0); grd.addColorStop(0, "rgba(180,210,255,0)"); grd.addColorStop(1, "rgba(235,245,255,0.95)");
        g.fillStyle = grd; g.beginPath(); g.moveTo(x - 170, f.y - 3); g.lineTo(x, f.y - 9); g.lineTo(x + 30, f.y); g.lineTo(x, f.y + 9); g.lineTo(x - 170, f.y + 3); g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 150, f.y); g.lineTo(x + 26, f.y); g.stroke(); break; }
      case "crescent": {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t * 0.8;
        g.translate(W / 2, 470); g.rotate(-Math.PI / 2 + (t - 0.5) * 1.6);
        const R = 120 + easeOut(t) * 330;
        g.strokeStyle = "rgba(150,255,190,0.9)"; g.lineWidth = 26 * (1 - t) + 6; g.shadowColor = "#6cf0a0"; g.shadowBlur = 26;
        g.beginPath(); g.arc(0, 0, R, -0.9, 0.9); g.stroke();
        g.strokeStyle = "rgba(230,255,240,0.95)"; g.lineWidth = 6 * (1 - t) + 1; g.beginPath(); g.arc(0, 0, R, -0.85, 0.85); g.stroke(); break; }
      case "sky": {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t * 0.7;
        for (let k = 0; k < 5; k++) {
          const x = 50 + k * 72, p = clamp(t * 1.6 - k * 0.08, 0, 1);
          const grd = g.createLinearGradient(0, LANE.top - 40, 0, GATE.y);
          grd.addColorStop(0, "rgba(255,120,90,0)"); grd.addColorStop(0.5, "rgba(255,170,130,0.95)"); grd.addColorStop(1, "rgba(255,80,50,0)");
          g.fillStyle = grd; g.save(); g.translate(x, 0); g.rotate(0.18); g.fillRect(-6 - p * 8, LANE.top - 40, 12 + p * 16, (GATE.y - LANE.top + 40) * p); g.restore();
        }
        g.strokeStyle = "rgba(255,220,200,0.9)"; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, 250, 40 + t * 260, 0, 6.28); g.stroke(); break; }
      case "trigram": {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t * 0.6;
        g.translate(f.x, f.y); g.rotate(t * 2.2);
        const R = 60 + easeOut(Math.min(1, t * 2)) * 110;
        g.strokeStyle = "rgba(170,210,255,0.9)"; g.lineWidth = 3; g.shadowColor = "#80b0ff"; g.shadowBlur = 18;
        g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.7, 0, 6.28); g.stroke();
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4; g.save(); g.rotate(a); g.translate(R * 0.85, 0);
          for (let b = 0; b < 3; b++) { const broken = ((k >> b) & 1) === 1; g.fillStyle = "rgba(220,235,255,0.95)"; if (broken) { g.fillRect(-12, -9 + b * 6, 10, 3.5); g.fillRect(2, -9 + b * 6, 10, 3.5); } else g.fillRect(-12, -9 + b * 6, 24, 3.5); }
          g.restore();
        }
        if (t > 0.3) { g.strokeStyle = "rgba(200,220,255," + (1 - t).toFixed(2) + ")"; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k * 1.05 + t * 3; g.beginPath(); g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a) * R + 18, Math.sin(a) * R + 40); g.lineTo(Math.cos(a) * R + 6, Math.sin(a) * R + 60); g.stroke(); } }
        break; }
      case "rain": {
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1 - t;
        const y = f.y - 160 + easeOut(t) * 160;
        g.strokeStyle = "rgba(255,224,138,0.95)"; g.lineWidth = 2.5; g.shadowColor = "#ffd45a"; g.shadowBlur = 8;
        g.beginPath(); g.moveTo(f.x + 6, y - 34); g.lineTo(f.x, y); g.stroke();
        if (t > 0.85) { g.beginPath(); g.arc(f.x, f.y, 10 * (t - 0.85) / 0.15 + 2, 0, 6.28); g.stroke(); }
        break; }
      case "quake": {
        g.globalAlpha = 1 - t;
        for (let k = 0; k < 3; k++) { const p = clamp(t * 1.5 - k * 0.15, 0, 1); g.strokeStyle = "rgba(255,190,110,0.9)"; g.lineWidth = 8 * (1 - p) + 1; g.beginPath(); g.ellipse(W / 2, GATE.y - 10, p * 260, p * 110, 0, 0, 6.28); g.stroke(); }
        g.strokeStyle = "rgba(40,28,18,0.9)"; g.lineWidth = 3;
        for (let k = 0; k < 7; k++) { const x = 30 + k * 52; g.beginPath(); g.moveTo(x, GATE.y); g.lineTo(x + 10, GATE.y - 30 * easeOut(t)); g.lineTo(x + 4, GATE.y - 60 * easeOut(t)); g.stroke(); }
        break; }
    }
    g.restore();
  }
}
function drawParticles(g) {
  for (const p of E.particles) {
    const a = clamp(p.life / p.max, 0, 1);
    g.save();
    if (p.kind === 2) { g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.size * (0.5 + a), 0, 6.28); g.fill(); }
    else if (p.kind === 1) {
      g.globalAlpha = a * 0.85; g.fillStyle = p.color; g.translate(p.x, p.y); g.rotate(p.rot);
      g.beginPath(); g.ellipse(0, 0, p.size * 1.6, p.size * 0.6, 0, 0, 6.28); g.fill();
    } else {
      g.globalAlpha = a * 0.9; g.fillStyle = p.color; const s = p.size * (0.6 + a * 0.8);
      g.beginPath(); g.arc(p.x, p.y, s, 0, 6.28); g.fill();
      g.globalAlpha = a * 0.25; g.beginPath(); g.arc(p.x, p.y, s * 1.8, 0, 6.28); g.fill();
    }
    g.restore();
  }
}
function drawPops(g) {
  for (const p of S.pops) {
    const t = p.t / p.dur;
    const pop = t < 0.15 ? 0.6 + (t / 0.15) * (p.crit ? 0.75 : 0.5) : (t < 0.3 ? (p.crit ? 1.35 : 1.1) - ((t - 0.15) / 0.15) * (p.crit ? 0.35 : 0.1) : 1);
    g.save(); g.globalAlpha = t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1;
    g.translate(p.x, p.y); g.scale(pop, pop);
    const size = p.small ? 12 : p.crit ? 22 : 16;
    if (p.crit) { g.shadowColor = "rgba(255,120,40,0.9)"; g.shadowBlur = 10; text(g, p.text, 0, 0, px(size, BRUSH), "#ffd45a", "center", "middle", "#7a1408", 5); }
    else text(g, p.text, 0, 0, p.small ? px(size, SERIF, 700) : px(size, BRUSH), p.color, "center", "middle", "rgba(10,8,6,0.9)", 4);
    g.restore();
  }
}
function drawFloats(g) {
  for (const f of S.floats) {
    const t = f.t / f.dur; const a = t < 0.15 ? t / 0.15 : t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1;
    g.save(); g.globalAlpha = a;
    const y = 210;
    const bg = g.createLinearGradient(0, y - 34, 0, y + 34); bg.addColorStop(0, "rgba(10,8,6,0)"); bg.addColorStop(0.5, "rgba(10,8,6,0.78)"); bg.addColorStop(1, "rgba(10,8,6,0)");
    g.fillStyle = bg; g.fillRect(0, y - 36, W, 72);
    g.strokeStyle = "rgba(200,164,92,0.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(40, y - 24); g.lineTo(W - 40, y - 24); g.moveTo(40, y + 26); g.lineTo(W - 40, y + 26); g.stroke();
    fitText(g, f.text, W / 2, y - 4, isZh() ? 34 : 28, BRUSH, "#f3e6c8", 320, "center", "rgba(0,0,0,0.8)", 4);
    fitText(g, f.sub, W / 2, y + 17, 13, SERIF, "#e0b86a", 340, "center", null, 0, 700);
    g.restore();
  }
}

// ---------------- 底部操作栏 ----------------
function drawHud(g) {
  const base = g.createLinearGradient(0, 792, 0, H); base.addColorStop(0, "rgba(12,10,8,0)"); base.addColorStop(1, "rgba(8,6,5,0.8)");
  g.fillStyle = base; g.fillRect(0, 792, W, H - 792);
  panel(g, UI.recruit); panel(g, UI.shovel); panel(g, UI.speed); panel(g, UI.mute);
  const rr0 = UI.recruit, cy = rr0.y + rr0.h / 2;
  const cost = E.recruitCostNow();
  const afford = S.grain >= cost && E.emptyCells().length > 0;
  text(g, T("recruit"), rr0.x + 38, cy + 1, px(isZh() ? 24 : 17, BRUSH), afford ? "#f4e6c8" : "#8a7e6a", "center", "middle", "rgba(0,0,0,0.7)", 3);
  g.fillStyle = "rgba(0,0,0,0.45)"; rr(g, rr0.x + 70, rr0.y + 7, 58, 24, 4); g.fill();
  fitText(g, (isZh() ? "粮" : "") + cost + (isZh() ? "" : " G"), rr0.x + 99, cy + 1, 13, SERIF, afford ? "#f0d28a" : "#c06050", 54, "center", null, 0, 700);
  const sh = UI.shovel;
  if (S.shovelMode) { g.strokeStyle = "#ffe08a"; g.lineWidth = 2.5; rr(g, sh.x, sh.y, sh.w, sh.h, 6); g.stroke(); }
  fitText(g, T("shovel"), sh.x + 24, cy + 1, isZh() ? 18 : 13, isZh() ? BRUSH : SERIF, "#f4e6c8", 46, "center", null, 0, 700);
  if (S.shovelCount > 0) text(g, "×" + S.shovelCount, sh.x + 56, cy + 1, px(15, BRUSH), "#ffd45a");
  else { // 看视频获得
    g.fillStyle = "#f0d28a"; const cx = sh.x + 57; g.beginPath(); g.moveTo(cx - 4, cy - 6); g.lineTo(cx + 5, cy); g.lineTo(cx - 4, cy + 6); g.closePath(); g.fill();
  }
  const rs = UI.speed;
  fitText(g, T("speed"), rs.x + 21, cy + 1, 12, SERIF, "#c8a45c", 36, "center", null, 0, 700);
  text(g, isZh() ? (S.speed === 2 ? "×二" : "×一") : "×" + S.speed, rs.x + 53, cy + 1, px(18, BRUSH), S.speed === 2 ? "#ffd45a" : "#f4e6c8");
  const rm = UI.mute, muted = Ink.audio && Ink.audio.muted;
  fitText(g, T("sound"), rm.x + 20, cy + 1, 12, SERIF, "#c8a45c", 34, "center", null, 0, 700);
  text(g, muted ? T("off") : T("on"), rm.x + 51, cy + 1, px(isZh() ? 19 : 13, isZh() ? BRUSH : SERIF, 700), muted ? "#8a7e6a" : "#f4e6c8");
  // 激励视频：粮草补给
  if (S.supplyUsedWave !== S.wave && !S.over && !S.modal) adButton(g, UI.adSupply, T(noAdNet() ? "supplyFree" : "adSupply"));
  // 每日目标
  if (S.mode === "daily" && S.daily) {
    const p = E.goalProgress();
    const s = T("goalTitle") + "：" + (isZh() ? S.daily.goal.zh : S.daily.goal.en) + (p >= 1 ? " ✓" : "");
    const gw = S.supplyUsedWave !== S.wave ? 156 : 240; g.fillStyle = "rgba(10,8,6,0.6)"; rr(g, 78, 52, gw, 24, 12); g.fill();
    fitText(g, s.replace("：", isZh() ? "：" : ": "), 78 + gw / 2, 64, 11, SERIF, p >= 1 ? "#9ff0b0" : "#e8d6ae", gw - 8, "center", null, 0, 700);
  }
}
function drawDrag(g) {
  if (!S.drag || !S.drag.moved) return;
  const u = S.grid[S.drag.from]; if (!u) return;
  const c = cellCenter(S.drag.from);
  drawTile(g, S.drag.from, u, { dx: S.drag.x - c.x, dy: S.drag.y - c.y - 14, scale: 1.12, alpha: 0.95 });
}

// ---------------- 名将横幅 ----------------
function miniTile(g, key, x, y, s) {
  g.fillStyle = "#e6d6b4"; rr(g, x - s / 2, y - s / 2, s, s, 4); g.fill();
  g.strokeStyle = "#8e1a12"; g.lineWidth = 1.4; rr(g, x - s / 2, y - s / 2, s, s, 4); g.stroke();
  const label = E.glyphText(key);
  if (isZh()) text(g, label, x, y + 1, px(s * 0.7, BRUSH), "#7a1a14");
  else fitText(g, label, x, y + 1, s * 0.3, BRUSH, "#7a1a14", s - 6);
}
function drawHeroBanner(g) {
  const b = S.heroBanner; if (!b) return;
  const t = b.t / b.dur;
  const a = t < 0.08 ? t / 0.08 : t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1;
  g.save(); g.globalAlpha = a * 0.72; g.fillStyle = "#050404"; g.fillRect(0, 0, W, H); g.restore();
  const cy = 250;
  g.save(); g.globalAlpha = a;
  const pr = mulberry(11);
  const grow = easeOut(clamp(b.t / 0.5, 0, 1));
  g.fillStyle = "rgba(150,22,16,0.85)";
  for (let k = 0; k < 26; k++) { const ang = pr() * 6.28, d = pr() * 150 * grow; const rr2 = (10 + pr() * 40) * grow; g.beginPath(); g.ellipse(W / 2 + Math.cos(ang) * d * 1.2, cy + Math.sin(ang) * d * 0.55, rr2 * 1.3, rr2 * 0.7, ang, 0, 6.28); g.fill(); }
  g.fillStyle = "rgba(20,8,6,0.55)"; for (let k = 0; k < 12; k++) { const ang = pr() * 6.28, d = pr() * 190 * grow; g.beginPath(); g.ellipse(W / 2 + Math.cos(ang) * d * 1.1, cy + Math.sin(ang) * d * 0.6, 6 + pr() * 16, 3 + pr() * 8, ang, 0, 6.28); g.fill(); }
  const bw = 340 * grow, bh = 124;
  g.fillStyle = "rgba(12,9,7,0.88)"; g.fillRect(W / 2 - bw / 2, cy - bh / 2, bw, bh);
  g.strokeStyle = "#c8a45c"; g.lineWidth = 2; g.strokeRect(W / 2 - bw / 2 + 4, cy - bh / 2 + 4, bw - 8, bh - 8);
  if (grow > 0.8) {
    text(g, T("heroBanner"), W / 2, cy - bh / 2 - 22, px(20, BRUSH), "#e0b86a", "center", "middle", "rgba(0,0,0,0.8)", 3);
    fitText(g, isZh() ? b.pair.zh : b.pair.en, W / 2, cy - 14, isZh() ? 50 : 34, BRUSH, "#f6ead2", bw - 30, "center", "rgba(120,20,14,0.9)", 6);
    fitText(g, isZh() ? b.pair.skillZh : b.pair.skillEn, W / 2, cy + 36, 22, BRUSH, "#ffcf6a", bw - 30, "center", "rgba(0,0,0,0.8)", 4);
    drawSeal(g, W / 2 + bw / 2 - 30, cy + bh / 2 - 4, 30, isZh() ? "将" : "将", 0.08);
  }
  const slide = easeOut(clamp(b.t / 0.4, 0, 1));
  if (b.t < 0.75) {
    const off = lerp(150, 104, slide);
    miniTile(g, b.pair.a, W / 2 - off, cy + 112, 54); miniTile(g, b.pair.b, W / 2 + off, cy + 112, 54);
    text(g, "＋", W / 2, cy + 112, px(22, SERIF, 700), "#e0b86a");
  } else {
    miniTile(g, b.pair.unit, W / 2, cy + 112, 60);
  }
  g.restore();
}

// ---------------- 奇谋三选一 ----------------
const DECREE_REFRESH = { x: 30, y: 512, w: 156, h: 34 };
const DECREE_ALL = { x: 204, y: 512, w: 156, h: 34 };
function drawDecree(g) {
  const m = S.modal; if (!m || m.kind !== "decree") return;
  const a = clamp(m.t / 0.25, 0, 1);
  g.save(); g.globalAlpha = a * 0.93; g.fillStyle = "#060504"; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalAlpha = a;
  text(g, T("decreeTitle"), W / 2, 84, px(isZh() ? 46 : 36, BRUSH), "#f4ead6", "center", "middle", "rgba(0,0,0,0.9)", 6);
  g.strokeStyle = "rgba(200,164,92,0.7)"; g.lineWidth = 1;
  g.beginPath(); g.moveTo(40, 124); g.lineTo(110, 124); g.moveTo(280, 124); g.lineTo(350, 124); g.stroke();
  fitText(g, (isZh() ? "第" + D.cnNum(S.wave) + "波告捷 · " : "Wave " + S.wave + " repelled · ") + T("decreeSub"), W / 2, 124, 14, SERIF, "#e0b86a", 170, "center", null, 0, 700);
  for (let k = 0; k < 3; k++) {
    const d = S.decreeChoices[k]; if (!d) continue; const r = E.decreeCardRect(k);
    const enter = easeOut(clamp((m.t - k * 0.07) / 0.3, 0, 1));
    const picked = m.picked === k || (m.all && m.picked >= 0), other = m.picked >= 0 && !picked;
    const lv = S.decreesLv[d.id] || 0;
    g.save();
    g.globalAlpha = a * enter * (other ? 0.45 : 1);
    g.translate(r.x + r.w / 2, r.y + r.h / 2 + (1 - enter) * 40 - (picked ? Math.sin(clamp(m.pickT / 0.3, 0, 1) * Math.PI) * 10 : 0));
    const sc = picked ? 1 + Math.sin(clamp(m.pickT / 0.3, 0, 1) * Math.PI) * 0.06 : 1;
    g.scale(sc, sc);
    const x = -r.w / 2, y = -r.h / 2, w = r.w, h = r.h;
    g.shadowColor = picked ? "rgba(255,200,90,0.9)" : "rgba(0,0,0,0.7)"; g.shadowBlur = picked ? 22 : 12; g.shadowOffsetY = 4;
    const pg = g.createLinearGradient(x, y, x + w, y); pg.addColorStop(0, "#d9c8a2"); pg.addColorStop(0.5, "#efe2c2"); pg.addColorStop(1, "#d2bf98");
    g.fillStyle = pg; rr(g, x, y + 8, w, h - 16, 4); g.fill(); g.shadowColor = "transparent";
    g.save(); rr(g, x, y + 8, w, h - 16, 4); g.clip();
    g.globalAlpha = 0.35; if (paperNoise) g.drawImage(paperNoise, x, y, w, h); g.globalAlpha = 1;
    const em = IMG[d.emblem];
    if (em) g.drawImage(em, x + 6, y + 28, w - 12, (w - 12) * 1.22);
    const fade = g.createLinearGradient(0, y + 120, 0, y + 156); fade.addColorStop(0, "rgba(232,218,188,0)"); fade.addColorStop(1, "rgba(232,218,188,1)");
    g.fillStyle = fade; g.fillRect(x + 4, y + 120, w - 8, 40);
    g.restore();
    g.strokeStyle = "#1c1713"; g.lineWidth = 4; rr(g, x + 1, y + 9, w - 2, h - 18, 4); g.stroke();
    g.strokeStyle = "#b8924a"; g.lineWidth = 1.2; rr(g, x + 5, y + 13, w - 10, h - 26, 3); g.stroke();
    const rod = (yy) => { const rg = g.createLinearGradient(0, yy - 6, 0, yy + 6); rg.addColorStop(0, "#5a4326"); rg.addColorStop(0.5, "#a6844a"); rg.addColorStop(1, "#3e2c18"); g.fillStyle = rg; rr(g, x - 5, yy - 6, w + 10, 12, 5); g.fill(); g.fillStyle = "#c8a45c"; g.beginPath(); g.arc(x - 5, yy, 5, 0, 6.28); g.arc(x + w + 5, yy, 5, 0, 6.28); g.fill(); };
    rod(y + 8); rod(y + h - 8);
    g.fillStyle = "#1c1713"; g.beginPath(); g.arc(0, y + 8, 12, 0, 6.28); g.fill(); g.strokeStyle = "#c8a45c"; g.lineWidth = 1.5; g.stroke();
    text(g, isZh() ? D.cnNum(k + 1) : String(k + 1), 0, y + 8, px(13, SERIF, 700), "#f0dcb0");
    fitText(g, isZh() ? d.zh : d.en, 0, y + 170, isZh() ? 25 : 16, BRUSH, "#1a1512", w - 12);
    (isZh() ? d.dZh : d.dEn).forEach((ln, li) => fitText(g, ln, 0, y + 196 + li * 16, 12, SERIF, "#3a2e22", w - 12, "center", null, 0, 700));
    const by = y + 240;
    g.fillStyle = "#7a140e"; rr(g, -42, by - 12, 84, 24, 12); g.fill(); g.strokeStyle = "#e0b86a"; g.lineWidth = 1.2; rr(g, -42, by - 12, 84, 24, 12); g.stroke();
    fitText(g, isZh() ? d.mZh : d.mEn, 0, by + 1, 14, BRUSH, "#ffd98a", 78);
    // 流派标签 + 叠加层数
    const syn = D.SYN_NAME[d.syn];
    fitText(g, (isZh() ? syn[0] : syn[1]) + " · " + (isZh() ? D.cnNum(lv + 1) + "层" : "Lv " + (lv + 1) + "/" + D.MAX_STACK), 0, y + 268, 11, SERIF, "#4a3a2a", w - 14, "center", null, 0, 700);
    fitText(g, isZh() ? d.tZh : d.tEn, 0, y + 292, 14, BRUSH, "#9e2018", w - 12);
    // 层数点
    for (let s = 0; s < D.MAX_STACK; s++) { g.beginPath(); g.arc(-12 + s * 12, y + 308, 3.5, 0, 6.28); g.fillStyle = s < lv ? "#9e2018" : "rgba(60,40,30,0.3)"; g.fill(); }
    if (picked) drawSeal(g, w / 2 - 18, y + h - 30, 26, isZh() ? "准" : "OK", -0.15);
    g.restore();
  }
  const noAds = noAdNet();
  adButton(g, DECREE_REFRESH, T(noAds ? "refreshFree" : "refresh"), m.picked < 0);
  adButton(g, DECREE_ALL, T(noAds ? "takeAllFree" : "takeAll"), m.picked < 0);
  const taken = Object.keys(S.decreesLv);
  if (taken.length) {
    const names = taken.map(id => { const d = D.DECREES.find(x => x.id === id); return (isZh() ? d.zh : d.en) + (S.decreesLv[id] > 1 ? "×" + S.decreesLv[id] : ""); }).join(" · ");
    fitText(g, T("taken") + (isZh() ? "：" : ": ") + names, W / 2, 566, 12, SERIF, "#d8c39a", 360, "center", null, 0, 700);
  }
  fitText(g, T("decreeFoot"), W / 2, 588, 13, SERIF, "#c8b48a", 360, "center", null, 0, 700);
  drawHeroListPanel(g, 606, 160);
  g.restore();
}
function drawHeroListPanel(g, py, ph) {
  g.save();
  g.fillStyle = "rgba(18,14,11,0.88)"; rr(g, 24, py, W - 48, ph, 6); g.fill();
  g.strokeStyle = "rgba(200,164,92,0.6)"; g.lineWidth = 1.5; rr(g, 24, py, W - 48, ph, 6); g.stroke();
  text(g, T("heroList"), W / 2, py + 18, px(17, BRUSH), "#e0b86a");
  const rows = 3, cols = 2;
  D.HEROES.forEach((hh, hi) => {
    const col = hi % cols, row = Math.floor(hi / cols);
    const x0 = 36 + col * 164, yy = py + 50 + row * 36;
    const unlocked = !!E.Save.codex[hh.id] || S.grid.some(u => u && u.glyph === hh.unit);
    miniTile(g, hh.a, x0 + 12, yy, 24); miniTile(g, hh.b, x0 + 40, yy, 24);
    text(g, "＋", x0 + 26, yy, px(10, SERIF, 700), "#c8a45c");
    fitText(g, isZh() ? hh.zh : hh.en, x0 + 58, yy - 6, isZh() ? 15 : 10, isZh() ? BRUSH : SERIF, unlocked ? "#f4e6c8" : "#cdbf9f", 100, "left", null, 0, 700);
    fitText(g, isZh() ? hh.skillZh : hh.skillEn, x0 + 58, yy + 9, 9, SERIF, "#c8a45c", 100, "left", null, 0, 700);
  });
  g.restore();
}

// ---------------- 复活 / 结算 ----------------
const REVIVE_BTN = { x: 70, y: 440, w: 250, h: 50 };
const GIVEUP_BTN = { x: 115, y: 506, w: 160, h: 40 };
function drawRevive(g) {
  const m = S.modal; if (!m || m.kind !== "revive") return;
  g.save(); g.fillStyle = "rgba(6,5,4,0.82)"; g.fillRect(0, 0, W, H);
  text(g, T("reviveTitle"), W / 2, 330, px(isZh() ? 56 : 38, BRUSH), "#d8402e", "center", "middle", "rgba(0,0,0,0.9)", 7);
  fitText(g, T("reviveDesc"), W / 2, 400, 14, SERIF, "#e8dcc0", 340, "center", null, 0, 700);
  adButton(g, REVIVE_BTN, T(noAdNet() ? "reviveFree" : "revive"));
  panel(g, GIVEUP_BTN); fitText(g, T("giveUp"), GIVEUP_BTN.x + GIVEUP_BTN.w / 2, GIVEUP_BTN.y + GIVEUP_BTN.h / 2, 16, isZh() ? BRUSH : SERIF, "#d8c39a", GIVEUP_BTN.w - 12, "center", null, 0, 700);
  g.restore();
}
const RES = {
  dbl: { x: 70, y: 520, w: 250, h: 46 },
  again: { x: 40, y: 584, w: 150, h: 48 },
  next: { x: 200, y: 584, w: 150, h: 48 },
  menu: { x: 120, y: 646, w: 150, h: 40 },
};
function resultButtons() {
  const nextOk = S.mode === "campaign" && S.victory && S.chapter < 3;
  return nextOk;
}
function drawResult(g) {
  if (!S.over) return;
  const a = clamp(S.resultT / 0.4, 0, 1);
  g.save(); g.globalAlpha = a;
  g.fillStyle = "rgba(6,5,4,0.93)"; g.fillRect(0, 0, W, H);
  text(g, S.victory ? T("victory") : T("defeat"), W / 2, 220, px(isZh() ? 84 : 60, BRUSH), S.victory ? "#f0d28a" : "#d8402e", "center", "middle", "rgba(0,0,0,0.9)", 8);
  const ch = D.CHAPTERS[S.chapter - 1];
  const modeName = S.mode === "campaign" ? (isZh() ? ch.zh : ch.en) : T(S.mode);
  fitText(g, modeName + " · " + (isZh() ? "坚守" + D.cnNum(E.wavesClearedNow()) + "波" : "held " + E.wavesClearedNow() + " waves"), W / 2, 290, 18, isZh() ? BRUSH : SERIF, "#e0b86a", 340, "center", null, 0, 700);
  const st = S.stats;
  const line = T("kills") + " " + st.kills + " · " + T("merges") + " " + st.merges + " · " + T("heroesCalled") + " " + st.heroCombos;
  fitText(g, line, W / 2, 326, 14, SERIF, "#e8dcc0", 350, "center", null, 0, 700);
  if (S.mode === "daily" && S.daily) fitText(g, (S.goalDone ? T("goalDone") : T("goalTitle") + (isZh() ? "：" : ": ") + (isZh() ? S.daily.goal.zh : S.daily.goal.en)), W / 2, 356, 14, SERIF, S.goalDone ? "#9ff0b0" : "#c8b48a", 350, "center", null, 0, 700);
  if (S.mode === "endless") fitText(g, T("best") + " " + E.Save.endlessBest + (S.newRecord ? " · " + T("record") : ""), W / 2, 356, 14, SERIF, "#c8b48a", 350, "center", null, 0, 700);
  // 军功
  panel(g, { x: 95, y: 384, w: 200, h: 54 });
  text(g, T("merit"), 135, 411, px(isZh() ? 22 : 16, isZh() ? BRUSH : SERIF, 700), "#c8a45c");
  text(g, "+" + S.meritEarned + (S.doubled ? " ✓" : ""), 225, 411, px(30, BRUSH), "#ffd45a");
  text(g, T("merit") + " " + E.Save.merit, W / 2, 460, px(14, SERIF, 700), "#d8c39a");
  if (!S.doubled) adButton(g, RES.dbl, T(noAdNet() ? "doubleFree" : "doubleMerit"));
  const nextOk = resultButtons();
  if (nextOk) {
    redButton(g, RES.again, T("again"), isZh() ? 24 : 18);
    redButton(g, RES.next, T("nextChapter"), isZh() ? 24 : 16);
  } else redButton(g, { x: 110, y: 584, w: 170, h: 48 }, T("again"), isZh() ? 24 : 18);
  panel(g, RES.menu); fitText(g, T("menu"), RES.menu.x + RES.menu.w / 2, RES.menu.y + RES.menu.h / 2, 16, isZh() ? BRUSH : SERIF, "#d8c39a", RES.menu.w - 12, "center", null, 0, 700);
  g.restore();
}
function drawToast(g) {
  if (!S.toast) return;
  const t = S.toast.t; const a = t < 0.15 ? t / 0.15 : t > 1.2 ? 1 - (t - 1.2) / 0.4 : 1;
  g.save(); g.globalAlpha = a;
  g.font = px(15, SERIF, 700); const w = Math.min(360, g.measureText(S.toast.msg).width + 36);
  g.fillStyle = "rgba(12,9,7,0.88)"; rr(g, W / 2 - w / 2, 440, w, 32, 16); g.fill();
  g.strokeStyle = "rgba(200,164,92,0.6)"; g.stroke();
  fitText(g, S.toast.msg, W / 2, 456, 15, SERIF, "#f4e6c8", w - 16, "center", null, 0, 700);
  g.restore();
}

// ---------------- 菜单 / 营地 / 图鉴 ----------------
const MENU = {
  campaign: { x: 55, y: 372, w: 280, h: 74 },
  daily: { x: 55, y: 458, w: 280, h: 74 },
  endless: { x: 55, y: 544, w: 280, h: 74 },
  camp: { x: 55, y: 640, w: 134, h: 52 },
  codex: { x: 201, y: 640, w: 134, h: 52 },
  mute: { x: 330, y: 16, w: 46, h: 30 },
};
const CHAPTER_RECT = i => ({ x: 40, y: 150 + i * 150, w: 310, h: 132 });
const PANEL_BACK = { x: 30, y: 770, w: 140, h: 46 };
const UP_RECT = i => ({ x: 26, y: 128 + i * 118, w: 338, h: 106 });
const UP_BUY = i => { const r = UP_RECT(i); return { x: r.x + r.w - 112, y: r.y + 32, w: 98, h: 44 }; };
function drawMenuBackdrop(g) {
  drawBackground(g, 1);
  g.fillStyle = "rgba(6,5,4,0.62)"; g.fillRect(0, 0, W, H);
  // 两侧精绘敌军作为装饰
  if (IMG.infantry) { g.save(); g.globalAlpha = 0.85; g.drawImage(IMG.infantry, -30, 250, 150, 150); g.restore(); }
  if (IMG.shield) { g.save(); g.globalAlpha = 0.85; g.scale(-1, 1); g.drawImage(IMG.shield, -420, 250, 150, 150); g.restore(); }
}
function drawMenu(g) {
  drawMenuBackdrop(g);
  if (IMG.boss) { g.save(); g.globalAlpha = 0.92; g.drawImage(IMG.boss, W / 2 - 105, 150, 210, 210); g.restore(); }
  if (isZh()) {
    text(g, "墨阵", W / 2, 112, px(96, BRUSH), "#f4ead6", "center", "middle", "rgba(0,0,0,0.9)", 8);
    text(g, "文字守城", W / 2, 330, px(46, BRUSH), "#e0b86a", "center", "middle", "rgba(0,0,0,0.9)", 6);
    drawSeal(g, W / 2 + 112, 334, 32, "守", 0.08);
  } else {
    fitText(g, "INKFRONT", W / 2, 112, 70, BRUSH, "#f4ead6", 340, "center", "rgba(0,0,0,0.9)", 8);
    text(g, "GLYPH DEFENSE", W / 2, 330, px(36, BRUSH), "#e0b86a", "center", "middle", "rgba(0,0,0,0.9)", 6);
    drawSeal(g, W / 2 + 140, 334, 32, "守", 0.08);
  }
  const modes = [["campaign", "campaignSub"], ["daily", "dailySub"], ["endless", "endlessSub"]];
  modes.forEach(([k, sub]) => {
    const r = MENU[k]; panel(g, r, 8);
    g.fillStyle = "#8e1a12"; rr(g, r.x + 12, r.y + 14, 6, r.h - 28, 3); g.fill();
    text(g, T(k), r.x + 32, r.y + 28, px(isZh() ? 30 : 24, BRUSH), "#f4e6c8", "left", "middle", "rgba(0,0,0,0.7)", 3);
    fitText(g, T(sub), r.x + 32, r.y + 54, 12, SERIF, "#c8a45c", r.w - 46, "left", null, 0, 700);
    if (k === "endless" && E.Save.endlessBest) text(g, T("best") + " " + E.Save.endlessBest, r.x + r.w - 14, r.y + 26, px(12, SERIF, 700), "#ffd45a", "right");
    if (k === "campaign") text(g, E.Save.chapterCleared + "/3", r.x + r.w - 14, r.y + 26, px(12, SERIF, 700), "#ffd45a", "right");
  });
  panel(g, MENU.camp, 8); panel(g, MENU.codex, 8);
  fitText(g, T("camp"), MENU.camp.x + MENU.camp.w / 2, MENU.camp.y + 27, isZh() ? 24 : 18, BRUSH, "#f4e6c8", MENU.camp.w - 12);
  fitText(g, T("codex"), MENU.codex.x + MENU.codex.w / 2, MENU.codex.y + 27, isZh() ? 24 : 18, BRUSH, "#f4e6c8", MENU.codex.w - 12);
  // 军功
  g.fillStyle = "rgba(10,8,6,0.7)"; rr(g, 14, 16, 120, 30, 15); g.fill(); g.strokeStyle = "rgba(200,164,92,0.6)"; g.stroke();
  fitText(g, T("merit") + " " + E.Save.merit, 74, 31, 14, SERIF, "#ffd45a", 110, "center", null, 0, 700);
  panel(g, MENU.mute, 6);
  text(g, Ink.audio && Ink.audio.muted ? T("off") : T("on"), MENU.mute.x + MENU.mute.w / 2, MENU.mute.y + 16, px(isZh() ? 18 : 13, isZh() ? BRUSH : SERIF, 700), "#f4e6c8");
  fitText(g, isZh() ? "拖动相同字合成升阶 · 拼字点将释放大招 · 奇谋三选一构筑流派" : "Merge glyphs · fuse hero runes · draft decrees", W / 2, 724, 12, SERIF, "#cdbf9f", 360, "center", null, 0, 700);
  if (S.menuPanel === "chapters") drawChapters(g);
  else if (S.menuPanel === "camp") drawCamp(g);
  else if (S.menuPanel === "codex") drawCodex(g);
}
function drawPanelHeader(g, title) {
  drawBackground(g, 1);
  g.fillStyle = "rgba(6,5,4,0.8)"; g.fillRect(0, 0, W, H);
  headerTitle(g, 16, 30);
  text(g, title, W / 2, 86, px(isZh() ? 40 : 32, BRUSH), "#f4ead6", "center", "middle", "rgba(0,0,0,0.9)", 6);
  panel(g, PANEL_BACK); fitText(g, T("back"), PANEL_BACK.x + PANEL_BACK.w / 2, PANEL_BACK.y + 24, 18, isZh() ? BRUSH : SERIF, "#e8d6ae", PANEL_BACK.w - 12, "center", null, 0, 700);
}
function chapterUnlocked(i) { return i === 0 || E.Save.chapterCleared >= i; }
function drawChapters(g) {
  drawPanelHeader(g, T("campaign"));
  D.CHAPTERS.forEach((ch, i) => {
    const r = CHAPTER_RECT(i), ok = chapterUnlocked(i);
    panel(g, r, 8);
    const bossImg = IMG.boss;
    if (bossImg) {
      g.save(); rr(g, r.x + 6, r.y + 6, 120, r.h - 12, 6); g.clip();
      const bg = bgForChapter(ch.id); if (bg) g.drawImage(bg, r.x + 6, r.y + 6, 120, r.h - 12);
      g.globalAlpha = ok ? 1 : 0.35;
      const spr = tintedSprite(bossImg, "boss", ch.id === 2 ? "rgba(70,40,140,0.32)" : ch.id === 3 ? "rgba(190,40,20,0.30)" : null);
      g.drawImage(spr, r.x + 4, r.y + 8, 124, 124);
      g.restore();
    }
    g.save(); if (!ok) g.globalAlpha = 0.55;
    text(g, (isZh() ? "第" + D.cnNum(i + 1) + "章 · " : "Chapter " + (i + 1) + " · ") + (isZh() ? ch.zh : ch.en), r.x + 136, r.y + 34, px(isZh() ? 24 : 17, BRUSH), "#f4e6c8", "left", "middle");
    fitText(g, isZh() ? ch.subZh : ch.subEn, r.x + 136, r.y + 64, 12, SERIF, "#c8a45c", r.w - 146, "left", null, 0, 700);
    const boss = D.ENEMY[ch.boss];
    fitText(g, (isZh() ? "首领：" : "Boss: ") + (isZh() ? boss.zh : boss.en), r.x + 136, r.y + 86, 12, SERIF, "#e8d6ae", r.w - 146, "left", null, 0, 700);
    const status = !ok ? T("chapterLocked") : E.Save.chapterCleared > i ? T("cleared") : T("start");
    fitText(g, status, r.x + 136, r.y + 110, 14, isZh() ? BRUSH : SERIF, !ok ? "#9a8a70" : E.Save.chapterCleared > i ? "#9ff0b0" : "#ffcf6a", r.w - 146, "left", null, 0, 700);
    g.restore();
    if (E.Save.chapterCleared > i) drawSeal(g, r.x + r.w - 30, r.y + 30, 28, isZh() ? "克" : "克", 0.1);
  });
}
function drawCamp(g) {
  drawPanelHeader(g, T("camp"));
  fitText(g, T("merit") + " " + E.Save.merit + " · " + T("campNote"), W / 2, 116, 13, SERIF, "#ffd45a", 350, "center", null, 0, 700);
  D.UPGRADES.forEach((u, i) => {
    const r = UP_RECT(i); panel(g, r, 8);
    const lv = E.upLv(u.id);
    text(g, isZh() ? u.zh : u.en, r.x + 16, r.y + 28, px(isZh() ? 26 : 20, BRUSH), "#f4e6c8", "left", "middle");
    fitText(g, isZh() ? u.dZh : u.dEn, r.x + 16, r.y + 56, 12, SERIF, "#c8a45c", r.w - 140, "left", null, 0, 700);
    // 等级格
    for (let k = 0; k < u.max; k++) { g.fillStyle = k < lv ? "#d8a23a" : "rgba(200,180,140,0.2)"; rr(g, r.x + 16 + k * 19, r.y + 76, 15, 10, 2); g.fill(); }
    const b = UP_BUY(i);
    if (lv >= u.max) { panel(g, b); fitText(g, T("maxed"), b.x + b.w / 2, b.y + b.h / 2, 16, isZh() ? BRUSH : SERIF, "#9a8a70", b.w - 10, "center", null, 0, 700); }
    else { const cost = D.upgradeCost(u, lv); redButton(g, b, T("upgrade"), isZh() ? 20 : 16, E.Save.merit >= cost); text(g, T("merit") + " " + cost, b.x + b.w / 2, b.y + b.h + 12, px(11, SERIF, 700), E.Save.merit >= cost ? "#ffd45a" : "#a07060"); }
    text(g, (isZh() ? D.cnNum(lv) : lv) + "/" + (isZh() ? D.cnNum(u.max) : u.max), r.x + r.w - 63, r.y + 22, px(12, SERIF, 700), "#e8d6ae");
  });
}
function drawCodex(g) {
  drawPanelHeader(g, T("codex"));
  D.HEROES.forEach((hh, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const r = { x: 24 + col * 174, y: 126 + row * 210, w: 166, h: 198 };
    const n = E.Save.codex[hh.id] || 0;
    panel(g, r, 8);
    const em = IMG[hh.emblem];
    g.save(); rr(g, r.x + 8, r.y + 8, r.w - 16, 92, 5); g.clip();
    if (em) { g.globalAlpha = n ? 1 : 0.35; g.drawImage(em, r.x + 8, r.y - 10, r.w - 16, (r.w - 16) * 1.2); }
    g.restore();
    miniTile(g, hh.a, r.x + 44, r.y + 116, 34); miniTile(g, hh.b, r.x + 90, r.y + 116, 34);
    text(g, "＋", r.x + 67, r.y + 116, px(12, SERIF, 700), "#c8a45c");
    miniTile(g, hh.unit, r.x + 134, r.y + 116, 34);
    fitText(g, isZh() ? hh.zh : hh.en, r.x + r.w / 2, r.y + 150, isZh() ? 22 : 13, BRUSH, n ? "#f4e6c8" : "#9a8a70", r.w - 12);
    fitText(g, isZh() ? hh.skillZh : hh.skillEn, r.x + r.w / 2, r.y + 172, 11, SERIF, "#c8a45c", r.w - 12, "center", null, 0, 700);
    fitText(g, n ? T("heroesCalled") + " " + n + " " + T("times") : T("locked"), r.x + r.w / 2, r.y + 188, 10, SERIF, n ? "#9ff0b0" : "#8a7e6a", r.w - 12, "center", null, 0, 700);
    if (n) drawSeal(g, r.x + r.w - 20, r.y + 22, 24, isZh() ? "得" : "得", 0.1);
  });
}

// ---------------- 战斗场景 ----------------
function drawBattle(g) {
  drawBackground(g, S.chapter);
  const sorted = S.enemies.slice().sort((a, b) => a.y - b.y);
  for (const e of sorted) drawEnemy(g, e);
  drawShots(g);
  drawFx(g);
  drawParticles(g);
  drawGate(g);
  drawGridBoard(g);
  drawPops(g);
  drawFloats(g);
  drawTopBar(g);
  drawHud(g);
  drawDrag(g);
  drawHeroBanner(g);
  drawDecree(g);
  drawRevive(g);
  drawResult(g);
  drawToast(g);
}
function render(c, transform) {
  ctx = c; IMG = Ink.IMG; BRUSH = isZh() ? BRUSH_CN : LATIN;
  ctx.setTransform(transform[0], 0, 0, transform[1], transform[2], transform[3]);
  ctx.save();
  if (S.shake > 0) { const a = S.shakeAmp * S.shake * S.shake; ctx.translate(rand(-a, a), rand(-a, a)); }
  if (S.scene === "menu") drawMenu(ctx); else drawBattle(ctx);
  if (S.flash > 0) { ctx.save(); ctx.globalAlpha = clamp(S.flash, 0, 0.5); ctx.fillStyle = S.flashColor; ctx.fillRect(-20, -20, W + 40, H + 40); ctx.restore(); }
  ctx.restore();
  // 桌面两侧留白由舞台背景负责
}
function initPaper() {
  const c = Ink.P.makeCanvas(128, 128); const g = c.getContext("2d");
  const id = g.createImageData(128, 128); const r = mulberry(7);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 60 * (0.4 + r() * 0.6); }
  g.putImageData(id, 0, 0); paperNoise = c;
}
Ink.R = { render, initPaper, MENU, BACK_BTN, CHAPTER_RECT, PANEL_BACK, UP_BUY, DECREE_REFRESH, DECREE_ALL, REVIVE_BTN, GIVEUP_BTN, RES, chapterUnlocked, resultButtons };
})(typeof GameGlobal !== "undefined" && GameGlobal ? GameGlobal : (typeof globalThis !== "undefined" ? globalThis : this));
