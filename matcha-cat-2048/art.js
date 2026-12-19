/* Matcha Cat 2048 - Canvas 2D Vector Art Engine (Desserts, Cat Tea Masters, Lacquered Tea Trays) */
(function (global) {
  'use strict';

  var DESSERTS = {
    2:    { en: 'Green Tea Leaf',       zh: '嫩抹茶叶',     bg: '#eef7dc', bg2: '#d9ecc0', border: '#9dc47a', text: '#2e5723' },
    4:    { en: 'Matcha Mochi',         zh: '抹茶大福',     bg: '#dcf2c5', bg2: '#bfe39e', border: '#7eb260', text: '#254a1c' },
    8:    { en: 'Sweet Dango',          zh: '三色团子',     bg: '#fce8ec', bg2: '#f7cfd9', border: '#df91a5', text: '#7b2a41' },
    16:   { en: 'Red Bean Dorayaki',    zh: '红豆铜锣烧',   bg: '#fcebd1', bg2: '#f4cfa0', border: '#d49552', text: '#6e3b10' },
    32:   { en: 'Custard Taiyaki',      zh: '卡仕达鲷鱼烧', bg: '#ffe8bf', bg2: '#f7c578', border: '#d4872c', text: '#6b3609' },
    64:   { en: 'Matcha Roll',          zh: '抹茶瑞士卷',   bg: '#cbe8ba', bg2: '#9fd087', border: '#5e9b4b', text: '#1d4418' },
    128:  { en: 'Sakura Daifuku',       zh: '樱花草莓大福', bg: '#ffdce6', bg2: '#f7b2c7', border: '#d96e8f', text: '#7a1f3d' },
    256:  { en: 'Uji Shaved Ice',       zh: '宇治金时刨冰', bg: '#d4f1e4', bg2: '#9adcc0', border: '#4ba683', text: '#144d38' },
    512:  { en: 'Cat Crepe',            zh: '猫咪可丽饼',   bg: '#fff0cc', bg2: '#f8d383', border: '#d4962e', text: '#613806' },
    1024: { en: 'Royal Tea Set',        zh: '皇家茶道组',   bg: '#e6ddf8', bg2: '#c5b1ee', border: '#876bc9', text: '#39216b' },
    2048: { en: 'Golden Matcha Parfait',zh: '黄金抹茶芭菲', bg: '#fff3b8', bg2: '#f5c84c', border: '#d18e12', text: '#573100' },
    4096: { en: 'Imperial Uji Crown',   zh: '至尊宇治皇冠', bg: '#ffe9a3', bg2: '#f4a835', border: '#b8680a', text: '#4a1f00' }
  };

  var SKINS = [
    { id: 'matcha_calico', en: 'Mochi Calico',    zh: '抹茶三花猫', cost: 0,   fur: '#fff8ec', patch1: '#d98a47', patch2: '#4f3a2c', earIn: '#f7b5be', accent: '#4d8242', accessory: 'headband' },
    { id: 'sakura_tabby',  en: 'Sakura Tabby',    zh: '樱花虎斑猫', cost: 100, fur: '#ffedf1', patch1: '#f0a6ba', patch2: '#d87a96', earIn: '#ffd0dc', accent: '#e57496', accessory: 'blossom' },
    { id: 'yuzu_ginger',   en: 'Yuzu Ginger',     zh: '柚子橘猫',   cost: 200, fur: '#ffd699', patch1: '#e6943c', patch2: '#c66f1d', earIn: '#ffbe9e', accent: '#f0b831', accessory: 'leaf' },
    { id: 'kuro_cha',      en: 'Kuro-Cha Cat',    zh: '黑茶招财猫', cost: 320, fur: '#3b3740', patch1: '#28252d', patch2: '#554f5c', earIn: '#e49aa9', accent: '#eab338', accessory: 'bell' },
    { id: 'royal_matcha',  en: 'Uji Shogun Cat',  zh: '宇治将军猫', cost: 480, fur: '#ffffff', patch1: '#dcebd0', patch2: '#95bd7d', earIn: '#f8bcc8', accent: '#f0b92b', accessory: 'crown' }
  ];

  var THEMES = [
    { id: 'hinoki',   en: 'Hinoki Lacquer',  zh: '桧木漆盘', cost: 0,   frame1: '#a87042', frame2: '#7a4b26', rim: '#d9a46c', inner: '#623a1d', cell: '#7a4c2a', cellBorder: '#936038', corner: '#e8c170' },
    { id: 'bamboo',   en: 'Kyoto Bamboo',    zh: '京都竹韵', cost: 120, frame1: '#6e9453', frame2: '#466932', rim: '#a5c782', inner: '#365225', cell: '#4a6e34', cellBorder: '#658d4b', corner: '#d9e8a8' },
    { id: 'sakura',   en: 'Sakura Bento',    zh: '樱花茶盒', cost: 220, frame1: '#cc7a93', frame2: '#964962', rim: '#f4b5c7', inner: '#7a374d', cell: '#944861', cellBorder: '#b2627b', corner: '#ffe1eb' },
    { id: 'midnight', en: 'Moonlit Urushi',  zh: '月夜黑漆', cost: 350, frame1: '#3a415a', frame2: '#222638', rim: '#d7b259', inner: '#191d2b', cell: '#292f45', cellBorder: '#3e4766', corner: '#f0cc72' },
    { id: 'imperial', en: 'Imperial Gold',   zh: '皇家鎏金', cost: 500, frame1: '#b83c2c', frame2: '#7d2116', rim: '#f2c75c', inner: '#5e170f', cell: '#7a2217', cellBorder: '#a33527', corner: '#ffe07d' }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function getSkin(id) {
    for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i];
    return SKINS[0];
  }

  function getTheme(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
  }

  function getDessert(val) {
    return DESSERTS[val] || DESSERTS[4096];
  }

  function drawTeaTray(ctx, x, y, w, h, themeId, gridSize) {
    var t = getTheme(themeId);
    ctx.save();

    // Outer drop shadow
    ctx.shadowColor = 'rgba(35, 24, 14, 0.28)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    var grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, t.frame1);
    grad.addColorStop(1, t.frame2);
    roundRect(ctx, x, y, w, h, 24);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Lacquer outer highlight rim
    roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 21);
    ctx.strokeStyle = t.rim;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Brass / Gold corner inlays
    var cSize = 14;
    var corners = [
      [x + 12, y + 12],
      [x + w - 12, y + 12],
      [x + 12, y + h - 12],
      [x + w - 12, y + h - 12]
    ];
    ctx.fillStyle = t.corner;
    for (var i = 0; i < corners.length; i++) {
      ctx.beginPath();
      ctx.arc(corners[i][0], corners[i][1], 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner recessed tray well
    var pad = 16;
    roundRect(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, 16);
    ctx.fillStyle = t.inner;
    ctx.fill();

    // Cell slots
    var gap = gridSize === 5 ? 8 : 11;
    var innerW = w - pad * 2 - gap * (gridSize + 1);
    var cellSize = innerW / gridSize;
    for (var r = 0; r < gridSize; r++) {
      for (var c = 0; c < gridSize; c++) {
        var cx = x + pad + gap + c * (cellSize + gap);
        var cy = y + pad + gap + r * (cellSize + gap);
        roundRect(ctx, cx, cy, cellSize, cellSize, gridSize === 5 ? 10 : 13);
        ctx.fillStyle = t.cell;
        ctx.fill();
        ctx.strokeStyle = t.cellBorder;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    ctx.restore();
    return { pad: pad, gap: gap, cellSize: cellSize };
  }

  function drawCuteFace(ctx, cx, cy, r, happy) {
    ctx.save();
    ctx.fillStyle = '#3a271b';
    ctx.strokeStyle = '#3a271b';
    ctx.lineWidth = Math.max(1.2, r * 0.14);
    ctx.lineCap = 'round';
    if (happy) {
      // Smiling arc eyes
      ctx.beginPath();
      ctx.arc(cx - r * 0.36, cy, r * 0.16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + r * 0.36, cy, r * 0.16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx - r * 0.35, cy, r * 0.11, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.35, cy, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
    // Blush
    ctx.fillStyle = 'rgba(242, 132, 152, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.52, cy + r * 0.18, r * 0.16, r * 0.1, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.52, cy + r * 0.18, r * 0.16, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tiny smile
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.16, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawDessertArt(ctx, cx, cy, r, val) {
    ctx.save();
    if (val === 2) {
      // Green Tea Leaf (twin leaves + dewdrop)
      ctx.translate(cx, cy);
      ctx.save();
      ctx.rotate(-0.42);
      ctx.fillStyle = '#5da145';
      ctx.beginPath();
      ctx.ellipse(-r * 0.18, 0, r * 0.58, r * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d7f2ba';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ctx.moveTo(-r * 0.6, 0);
      ctx.lineTo(r * 0.25, 0);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.rotate(0.45);
      ctx.fillStyle = '#78bc59';
      ctx.beginPath();
      ctx.ellipse(r * 0.22, -r * 0.06, r * 0.48, r * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dewdrop
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.22, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
    } else if (val === 4) {
      // Matcha Mochi (plump dusted green mochi with cute face)
      ctx.fillStyle = '#7ebc59';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.08, r * 0.72, r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(235, 250, 214, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.15, cy - r * 0.18, r * 0.38, r * 0.16, -0.15, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, cx, cy + r * 0.12, r * 0.55, false);
    } else if (val === 8) {
      // Sweet Dango (three-color skewered dango)
      ctx.strokeStyle = '#9c6c3b';
      ctx.lineWidth = r * 0.11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.65, cy + r * 0.62);
      ctx.lineTo(cx + r * 0.62, cy - r * 0.62);
      ctx.stroke();

      var cols = ['#7ec25d', '#fff9ed', '#f7a5ba'];
      var offs = [[-0.34, 0.34], [0, 0], [0.34, -0.34]];
      for (var i = 0; i < 3; i++) {
        ctx.fillStyle = cols[i];
        ctx.beginPath();
        ctx.arc(cx + offs[i][0] * r, cy + offs[i][1] * r, r * 0.31, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(cx + offs[i][0] * r - r * 0.09, cy + offs[i][1] * r - r * 0.09, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (val === 16) {
      // Red Bean Dorayaki
      ctx.fillStyle = '#c97a32';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.22, r * 0.72, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sweet red bean filling
      ctx.fillStyle = '#6c2b2c';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.05, r * 0.68, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      // Top pancake dome
      ctx.fillStyle = '#d98c3e';
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.14, r * 0.72, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2b86d';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.14, cy - r * 0.26, r * 0.36, r * 0.13, -0.1, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, cx, cy - r * 0.12, r * 0.45, true);
    } else if (val === 32) {
      // Custard Taiyaki (cute fish waffle)
      ctx.fillStyle = '#e09638';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.08, cy, r * 0.58, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tail fin
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.36, cy);
      ctx.lineTo(cx + r * 0.78, cy - r * 0.38);
      ctx.lineTo(cx + r * 0.74, cy + r * 0.38);
      ctx.closePath();
      ctx.fill();
      // Scales texture
      ctx.strokeStyle = '#b96e1d';
      ctx.lineWidth = r * 0.07;
      for (var sx = -0.1; sx <= 0.22; sx += 0.16) {
        ctx.beginPath();
        ctx.arc(cx + sx * r, cy, r * 0.14, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
      }
      // Eye
      ctx.fillStyle = '#472508';
      ctx.beginPath();
      ctx.arc(cx - r * 0.36, cy - r * 0.08, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      // Custard peek
      ctx.fillStyle = '#ffe585';
      ctx.beginPath();
      ctx.arc(cx - r * 0.58, cy + r * 0.05, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (val === 64) {
      // Matcha Roll Cake
      ctx.fillStyle = '#569444';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2);
      ctx.fill();
      // Cream spiral
      ctx.fillStyle = '#fff9ea';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#569444';
      ctx.lineWidth = r * 0.12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var a = 0; a < Math.PI * 3.1; a += 0.2) {
        var sr = r * 0.04 + (a / (Math.PI * 3.1)) * r * 0.34;
        var px = cx + Math.cos(a) * sr;
        var py = cy + Math.sin(a) * sr;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Tiny mint leaf on top
      ctx.fillStyle = '#8ad167';
      ctx.beginPath();
      ctx.ellipse(cx + r * 0.24, cy - r * 0.58, r * 0.2, r * 0.1, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (val === 128) {
      // Sakura Daifuku (pink mochi + strawberry)
      ctx.fillStyle = '#f8b2c7';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.16, r * 0.70, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      // Strawberry on top
      ctx.fillStyle = '#e54759';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.66);
      ctx.quadraticCurveTo(cx + r * 0.34, cy - r * 0.45, cx + r * 0.22, cy - r * 0.18);
      ctx.quadraticCurveTo(cx, cy - r * 0.06, cx - r * 0.22, cy - r * 0.18);
      ctx.quadraticCurveTo(cx - r * 0.34, cy - r * 0.45, cx, cy - r * 0.66);
      ctx.fill();
      // Leaf cap
      ctx.fillStyle = '#5fa849';
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.22, r * 0.26, r * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, cx, cy + r * 0.2, r * 0.5, true);
    } else if (val === 256) {
      // Uji Shaved Ice (Kakigori)
      // Ice mound
      ctx.fillStyle = '#f4fff4';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.05, r * 0.58, Math.PI, 0);
      ctx.fill();
      // Matcha syrup cap
      ctx.fillStyle = '#5da449';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.1, r * 0.54, Math.PI * 1.08, -0.08);
      ctx.quadraticCurveTo(cx + r * 0.2, cy + r * 0.05, cx, cy - r * 0.04);
      ctx.quadraticCurveTo(cx - r * 0.25, cy + r * 0.08, cx - r * 0.52, cy - r * 0.12);
      ctx.fill();
      // Red beans & mochi balls
      ctx.fillStyle = '#6c292c';
      ctx.beginPath();
      ctx.arc(cx - r * 0.24, cy - r * 0.14, r * 0.1, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.26, cy - r * 0.18, r * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9ea';
      ctx.beginPath();
      ctx.arc(cx + r * 0.04, cy - r * 0.42, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      // Ceramic bowl
      ctx.fillStyle = '#3a7c82';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.62, cy + r * 0.04);
      ctx.quadraticCurveTo(cx - r * 0.52, cy + r * 0.64, cx, cy + r * 0.64);
      ctx.quadraticCurveTo(cx + r * 0.52, cy + r * 0.64, cx + r * 0.62, cy + r * 0.04);
      ctx.closePath();
      ctx.fill();
    } else if (val === 512) {
      // Cat Crepe Cone
      // Cone wrapper
      ctx.fillStyle = '#f2c078';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy - r * 0.12);
      ctx.lineTo(cx + r * 0.55, cy - r * 0.12);
      ctx.lineTo(cx, cy + r * 0.72);
      ctx.closePath();
      ctx.fill();
      // Paper wrap
      ctx.fillStyle = '#f58ca6';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.38, cy + r * 0.14);
      ctx.lineTo(cx + r * 0.38, cy + r * 0.14);
      ctx.lineTo(cx, cy + r * 0.72);
      ctx.closePath();
      ctx.fill();
      // Cream puff cat head
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.2, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      // Cat ears
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.36, cy - r * 0.42);
      ctx.lineTo(cx - r * 0.26, cy - r * 0.74);
      ctx.lineTo(cx - r * 0.06, cy - r * 0.52);
      ctx.moveTo(cx + r * 0.36, cy - r * 0.42);
      ctx.lineTo(cx + r * 0.26, cy - r * 0.74);
      ctx.lineTo(cx + r * 0.06, cy - r * 0.52);
      ctx.fill();
      drawCuteFace(ctx, cx, cy - r * 0.18, r * 0.42, true);
    } else if (val === 1024) {
      // Royal Tea Set (Chawan bowl + bamboo whisk)
      // Whisk behind
      ctx.strokeStyle = '#d4a357';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.32, cy - r * 0.58);
      ctx.lineTo(cx + r * 0.16, cy - r * 0.06);
      ctx.stroke();
      ctx.fillStyle = '#c58f3d';
      roundRect(ctx, cx + r * 0.22, cy - r * 0.68, r * 0.26, r * 0.28, 4);
      ctx.fill();
      // Ceramic chawan
      ctx.fillStyle = '#4c386e';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.66, cy - r * 0.12);
      ctx.quadraticCurveTo(cx - r * 0.62, cy + r * 0.64, cx, cy + r * 0.64);
      ctx.quadraticCurveTo(cx + r * 0.62, cy + r * 0.64, cx + r * 0.66, cy - r * 0.12);
      ctx.closePath();
      ctx.fill();
      // Frothy matcha surface
      ctx.fillStyle = '#6db852';
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.12, r * 0.64, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      // Gold kintsugi rim
      ctx.strokeStyle = '#f3cb57';
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.12, r * 0.64, r * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // 2048+ Golden Matcha Parfait
      // Radiant glow
      ctx.fillStyle = 'rgba(255, 224, 110, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      // Parfait glass base
      ctx.fillStyle = '#e8b339';
      ctx.fillRect(cx - r * 0.28, cy + r * 0.56, r * 0.56, r * 0.12);
      ctx.fillRect(cx - r * 0.08, cy + r * 0.38, r * 0.16, r * 0.2);
      // Tall parfait cup
      ctx.fillStyle = '#5da449';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.46, cy - r * 0.22);
      ctx.lineTo(cx + r * 0.46, cy - r * 0.22);
      ctx.lineTo(cx + r * 0.26, cy + r * 0.44);
      ctx.lineTo(cx - r * 0.26, cy + r * 0.44);
      ctx.closePath();
      ctx.fill();
      // Cream layer
      ctx.fillStyle = '#fff9ea';
      ctx.fillRect(cx - r * 0.36, cy + r * 0.02, r * 0.72, r * 0.14);
      // Soft serve swirl top
      ctx.fillStyle = '#7ec75c';
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.34, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      // Gold star / crown topper
      ctx.fillStyle = '#ffcf33';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.76);
      ctx.lineTo(cx + r * 0.13, cy - r * 0.54);
      ctx.lineTo(cx + r * 0.34, cy - r * 0.52);
      ctx.lineTo(cx + r * 0.18, cy - r * 0.38);
      ctx.lineTo(cx + r * 0.22, cy - r * 0.18);
      ctx.lineTo(cx, cy - r * 0.3);
      ctx.lineTo(cx - r * 0.22, cy - r * 0.18);
      ctx.lineTo(cx - r * 0.18, cy - r * 0.38);
      ctx.lineTo(cx - r * 0.34, cy - r * 0.52);
      ctx.lineTo(cx - r * 0.13, cy - r * 0.54);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDessertTile(ctx, x, y, size, value, opts) {
    opts = opts || {};
    var scale = opts.scale == null ? 1 : opts.scale;
    var selected = !!opts.selected;
    var d = getDessert(value);
    var cx = x + size / 2;
    var cy = y + size / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-size / 2, -size / 2);

    // Tile shadow
    ctx.shadowColor = value >= 1024 ? 'rgba(235, 175, 42, 0.45)' : 'rgba(35, 24, 14, 0.22)';
    ctx.shadowBlur = value >= 1024 ? 14 : 7;
    ctx.shadowOffsetY = 3;

    var g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, d.bg);
    g.addColorStop(1, d.bg2);
    roundRect(ctx, 0, 0, size, size, Math.max(9, size * 0.16));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Border
    ctx.strokeStyle = selected ? '#ff5733' : d.border;
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.stroke();

    // Soft top gloss
    roundRect(ctx, size * 0.08, size * 0.06, size * 0.84, size * 0.22, size * 0.1);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fill();

    // Dessert illustration centered slightly above bottom value pill
    drawDessertArt(ctx, size * 0.5, size * 0.44, size * 0.33, value);

    // Value badge pill at bottom
    var badgeW = size * (value >= 1024 ? 0.66 : 0.54);
    var badgeH = size * 0.24;
    var bx = (size - badgeW) / 2;
    var by = size - badgeH - size * 0.06;
    roundRect(ctx, bx, by, badgeW, badgeH, badgeH / 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    ctx.fill();

    ctx.fillStyle = d.text;
    var fontSize = Math.round(size * (value >= 1024 ? 0.17 : 0.20));
    ctx.font = '900 ' + fontSize + 'px "Nunito", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(value), size / 2, by + badgeH / 2 + 0.5);

    ctx.restore();
  }

  function drawCatMaster(ctx, cx, cy, size, skinId, mood, t) {
    var skin = getSkin(skinId);
    t = t || 0;
    var bob = Math.sin(t * 2.8) * size * 0.025 + (mood === 'excited' || mood === 'victory' ? -Math.abs(Math.sin(t * 8)) * size * 0.07 : 0);
    var blink = (t % 4.2) > 4.02;

    ctx.save();
    ctx.translate(cx, cy + bob);

    // Cushion / tea mat under cat
    ctx.fillStyle = skin.accent;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.42, size * 0.48, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Swishing tail
    ctx.strokeStyle = skin.fur;
    ctx.lineWidth = size * 0.11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(size * 0.28, size * 0.30);
    ctx.quadraticCurveTo(size * 0.54, size * 0.24 + Math.sin(t * 4) * size * 0.08, size * 0.48, size * 0.02);
    ctx.stroke();

    // Plump body
    ctx.fillStyle = skin.fur;
    ctx.strokeStyle = 'rgba(58, 42, 30, 0.22)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.25, size * 0.34, size * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tea apron / scarf
    ctx.fillStyle = skin.accent;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.22, size * 0.22, size * 0.13, 0, 0, Math.PI);
    ctx.fill();

    // Ears
    var earTwitch = Math.sin(t * 3.5) > 0.92 ? 0.08 : 0;
    ctx.fillStyle = skin.fur;
    // Left ear
    ctx.save();
    ctx.rotate(-earTwitch);
    ctx.beginPath();
    ctx.moveTo(-size * 0.30, -size * 0.10);
    ctx.lineTo(-size * 0.36, -size * 0.44);
    ctx.lineTo(-size * 0.08, -size * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin.earIn;
    ctx.beginPath();
    ctx.moveTo(-size * 0.26, -size * 0.15);
    ctx.lineTo(-size * 0.31, -size * 0.36);
    ctx.lineTo(-size * 0.13, -size * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Right ear
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.moveTo(size * 0.30, -size * 0.10);
    ctx.lineTo(size * 0.36, -size * 0.44);
    ctx.lineTo(size * 0.08, -size * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin.earIn;
    ctx.beginPath();
    ctx.moveTo(size * 0.26, -size * 0.15);
    ctx.lineTo(size * 0.31, -size * 0.36);
    ctx.lineTo(size * 0.13, -size * 0.26);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.06, size * 0.36, size * 0.30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forehead patches
    ctx.fillStyle = skin.patch1;
    ctx.beginPath();
    ctx.ellipse(-size * 0.16, -size * 0.24, size * 0.13, size * 0.09, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin.patch2;
    ctx.beginPath();
    ctx.ellipse(size * 0.18, -size * 0.22, size * 0.10, size * 0.07, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Accessory
    if (skin.accessory === 'headband') {
      ctx.fillStyle = skin.accent;
      roundRect(ctx, -size * 0.32, -size * 0.28, size * 0.64, size * 0.09, 4);
      ctx.fill();
    } else if (skin.accessory === 'blossom') {
      ctx.fillStyle = '#ff9cb7';
      for (var p = 0; p < 5; p++) {
        var ang = p * Math.PI * 2 / 5;
        ctx.beginPath();
        ctx.arc(size * 0.22 + Math.cos(ang) * size * 0.06, -size * 0.30 + Math.sin(ang) * size * 0.06, size * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe57f';
      ctx.beginPath();
      ctx.arc(size * 0.22, -size * 0.30, size * 0.03, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin.accessory === 'leaf') {
      ctx.fillStyle = '#6db852';
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.38, size * 0.14, size * 0.07, -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin.accessory === 'bell') {
      ctx.fillStyle = '#f3c13a';
      ctx.beginPath();
      ctx.arc(0, size * 0.18, size * 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (skin.accessory === 'crown') {
      ctx.fillStyle = '#f4c13a';
      ctx.beginPath();
      ctx.moveTo(-size * 0.16, -size * 0.32);
      ctx.lineTo(-size * 0.18, -size * 0.48);
      ctx.lineTo(-size * 0.05, -size * 0.39);
      ctx.lineTo(0, -size * 0.52);
      ctx.lineTo(size * 0.05, -size * 0.39);
      ctx.lineTo(size * 0.18, -size * 0.48);
      ctx.lineTo(size * 0.16, -size * 0.32);
      ctx.closePath();
      ctx.fill();
    }

    // Eyes
    var eyeColor = skin.id === 'kuro_cha' ? '#ffe078' : '#322219';
    ctx.fillStyle = eyeColor;
    ctx.strokeStyle = eyeColor;
    ctx.lineWidth = Math.max(1.8, size * 0.032);
    ctx.lineCap = 'round';
    if (mood === 'happy' || mood === 'excited' || mood === 'victory') {
      ctx.beginPath();
      ctx.arc(-size * 0.14, -size * 0.06, size * 0.065, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(size * 0.14, -size * 0.06, size * 0.065, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (blink) {
      ctx.beginPath();
      ctx.moveTo(-size * 0.20, -size * 0.06);
      ctx.lineTo(-size * 0.08, -size * 0.06);
      ctx.moveTo(size * 0.08, -size * 0.06);
      ctx.lineTo(size * 0.20, -size * 0.06);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-size * 0.14, -size * 0.06, size * 0.052, 0, Math.PI * 2);
      ctx.arc(size * 0.14, -size * 0.06, size * 0.052, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-size * 0.155, -size * 0.078, size * 0.018, 0, Math.PI * 2);
      ctx.arc(size * 0.125, -size * 0.078, size * 0.018, 0, Math.PI * 2);
      ctx.fill();
    }

    // Blush cheeks
    ctx.fillStyle = 'rgba(245, 134, 160, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.22, size * 0.02, size * 0.07, size * 0.04, 0, 0, Math.PI * 2);
    ctx.ellipse(size * 0.22, size * 0.02, size * 0.07, size * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nose & cat mouth :3
    ctx.fillStyle = '#eb8aa0';
    ctx.beginPath();
    ctx.arc(0, -size * 0.005, size * 0.028, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.id === 'kuro_cha' ? '#e7d7cb' : '#3d2a1f';
    ctx.lineWidth = Math.max(1.4, size * 0.024);
    ctx.beginPath();
    ctx.arc(-size * 0.042, size * 0.032, size * 0.042, 0, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(size * 0.042, size * 0.032, size * 0.042, Math.PI * 0.15, Math.PI);
    ctx.stroke();

    // Little paws holding a matcha cup
    ctx.fillStyle = '#5da449';
    roundRect(ctx, -size * 0.12, size * 0.17, size * 0.24, size * 0.18, 5);
    ctx.fill();
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.arc(-size * 0.14, size * 0.26, size * 0.07, 0, Math.PI * 2);
    ctx.arc(size * 0.14, size * 0.26, size * 0.07, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  global.MatchaArt = {
    DESSERTS: DESSERTS,
    SKINS: SKINS,
    THEMES: THEMES,
    getSkin: getSkin,
    getTheme: getTheme,
    getDessert: getDessert,
    drawTeaTray: drawTeaTray,
    drawDessertTile: drawDessertTile,
    drawDessertArt: drawDessertArt,
    drawCatMaster: drawCatMaster,
    roundRect: roundRect
  };
})(window);
