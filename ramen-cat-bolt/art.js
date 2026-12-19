/* HuohuoStudio Canvas 2D Art & Theme renderer for Ramen Cat Bolt: Bento Unpack */
(function (global) {
  'use strict';

  var BOLT_COLORS = [
    { id: 0, key: 'salmon',  nameEn: 'Salmon Pink',  nameZh: '三文鱼粉', fill: '#FF6B81', dark: '#D1455C', light: '#FFB3BF', rim: '#7E2030', emblem: 'spiral' },
    { id: 1, key: 'matcha',  nameEn: 'Matcha Green', nameZh: '抹茶绿',   fill: '#4DBB86', dark: '#2E8E61', light: '#A9E8C8', rim: '#1B593B', emblem: 'leaf' },
    { id: 2, key: 'tamago',  nameEn: 'Tamago Gold',  nameZh: '玉子金',   fill: '#F6BA3B', dark: '#C88914', light: '#FFE59E', rim: '#784D07', emblem: 'star' },
    { id: 3, key: 'berry',   nameEn: 'Berry Purple', nameZh: '莓果紫',   fill: '#9C6EFF', dark: '#6E42CC', light: '#D5C2FF', rim: '#3F2180', emblem: 'flower' },
    { id: 4, key: 'soda',    nameEn: 'Sky Soda',     nameZh: '苏打蓝',   fill: '#42B7EC', dark: '#2187BA', light: '#AEE4FF', rim: '#125375', emblem: 'drop' },
    { id: 5, key: 'sesame',  nameEn: 'Sesame Amber', nameZh: '芝麻琥珀', fill: '#E57D39', dark: '#B35318', light: '#FFC59C', rim: '#6C2F0A', emblem: 'paw' }
  ];

  var CAT_SKINS = [
    { id: 'calico',  price: 0,   nameEn: 'Mochi Calico',    nameZh: '麻薯三花猫', fur: '#FFF5E4', ear: '#F39B6D', patch: '#E68A57', patch2: '#5D4037', cheek: '#FF9AA2', hat: '#FFFFFF', scarf: '#D95B43', icon: '🐱' },
    { id: 'matcha',  price: 120, nameEn: 'Matcha Tabby',    nameZh: '抹茶虎斑猫', fur: '#E8F6E3', ear: '#7CC68D', patch: '#5AA469', patch2: '#3B6E47', cheek: '#FF9EB5', hat: '#FFFDF5', scarf: '#3E8E63', icon: '🍵' },
    { id: 'sakura',  price: 220, nameEn: 'Sakura Cream',    nameZh: '樱花奶油猫', fur: '#FFEBF0', ear: '#FF9DB6', patch: '#F77CA0', patch2: '#D95D82', cheek: '#FF7597', hat: '#FFFFFF', scarf: '#E85D88', icon: '🌸' },
    { id: 'shoyu',   price: 350, nameEn: 'Shoyu Tuxedo',    nameZh: '酱油礼服猫', fur: '#4D454A', ear: '#FF9AA2', patch: '#2E282C', patch2: '#FFF8EE', cheek: '#FF8A9E', hat: '#FFFDF8', scarf: '#F2A93B', icon: '🍜' },
    { id: 'golden',  price: 500, nameEn: 'Golden Maneki',   nameZh: '招财金厨猫', fur: '#FFE38A', ear: '#E89B2D', patch: '#F5B841', patch2: '#C87812', cheek: '#FF7E79', hat: '#FFF9E2', scarf: '#D94336', icon: '✨' }
  ];

  var COUNTER_THEMES = [
    {
      id: 'hinoki', price: 0, nameEn: 'Hinoki Wood', nameZh: '桧木拉面台', icon: '🪵',
      bgTop: '#FFF6E8', bgBot: '#F2D8B7', counter: '#E7C093', counterEdge: '#C79662',
      boxOuter: '#7A462B', boxInner: '#F9E7CE', boxTrim: '#D98E54',
      dockBg: '#D8B083', dockSlot: '#B68859', plateTint: [255, 249, 238]
    },
    {
      id: 'sakura_bar', price: 150, nameEn: 'Sakura Tea Bar', nameZh: '樱花茶室台', icon: '🌸',
      bgTop: '#FFF2F6', bgBot: '#F9D6E2', counter: '#F2B8CB', counterEdge: '#D88AA5',
      boxOuter: '#843D56', boxInner: '#FFF0F5', boxTrim: '#EC8FAF',
      dockBg: '#E6A7BC', dockSlot: '#C77E98', plateTint: [255, 243, 248]
    },
    {
      id: 'matcha_inn', price: 250, nameEn: 'Matcha Ryokan', nameZh: '抹茶旅馆台', icon: '🎋',
      bgTop: '#F3FAEE', bgBot: '#D6ECCB', counter: '#B7D9A7', counterEdge: '#88B476',
      boxOuter: '#3F6341', boxInner: '#F1F9EC', boxTrim: '#7FB275',
      dockBg: '#A6C998', dockSlot: '#7FA570', plateTint: [244, 252, 240]
    },
    {
      id: 'midnight_ramen', price: 400, nameEn: 'Yatai Night Stall', nameZh: '深夜屋台', icon: '🏮',
      bgTop: '#2E2B42', bgBot: '#1E1B2E', counter: '#453D5C', counterEdge: '#2D2740',
      boxOuter: '#8B322C', boxInner: '#37304B', boxTrim: '#E8834A',
      dockBg: '#3D3554', dockSlot: '#28223A', plateTint: [232, 224, 255]
    },
    {
      id: 'imperial_gold', price: 600, nameEn: 'Royal Lacquer', nameZh: '御膳漆器盒', icon: '👑',
      bgTop: '#FFF5DE', bgBot: '#F4D498', counter: '#DFAA5B', counterEdge: '#B87E2E',
      boxOuter: '#6D1E22', boxInner: '#FBF0D9', boxTrim: '#E9B949',
      dockBg: '#C99549', dockSlot: '#9E6E28', plateTint: [255, 247, 224]
    }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function getSkin(id) {
    for (var i = 0; i < CAT_SKINS.length; i++) if (CAT_SKINS[i].id === id) return CAT_SKINS[i];
    return CAT_SKINS[0];
  }

  function getTheme(id) {
    for (var i = 0; i < COUNTER_THEMES.length; i++) if (COUNTER_THEMES[i].id === id) return COUNTER_THEMES[i];
    return COUNTER_THEMES[0];
  }

  function drawBackground(ctx, w, h, theme) {
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm wood slats in background
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = theme.counterEdge;
    var step = 36;
    for (var y = 0; y < h; y += step) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.restore();
  }

  function drawCatChef(ctx, cx, cy, scale, skinId, mood, timeSec) {
    var skin = getSkin(skinId);
    ctx.save();
    ctx.translate(cx, cy);
    var bob = Math.sin(timeSec * (mood === 'cheer' ? 9 : 3.2)) * (mood === 'cheer' ? 4 : 2);
    ctx.translate(0, bob);
    ctx.scale(scale, scale);

    // Body / Apron
    ctx.fillStyle = skin.fur;
    ctx.strokeStyle = '#473026';
    ctx.lineWidth = 2.6;
    roundRect(ctx, -26, 8, 52, 30, 14);
    ctx.fill();
    ctx.stroke();

    // Scarf / Neckerchief
    ctx.fillStyle = skin.scarf;
    roundRect(ctx, -22, 8, 44, 11, 5);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(-30, -33);
    ctx.lineTo(-9, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(24, -10);
    ctx.lineTo(30, -33);
    ctx.lineTo(9, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ears
    ctx.fillStyle = skin.ear;
    ctx.beginPath();
    ctx.moveTo(-22, -13);
    ctx.lineTo(-26, -27);
    ctx.lineTo(-13, -21);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(22, -13);
    ctx.lineTo(26, -27);
    ctx.lineTo(13, -21);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.ellipse(0, -4, 28, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forehead tabby/calico patch
    ctx.fillStyle = skin.patch;
    ctx.beginPath();
    ctx.ellipse(-11, -18, 9, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin.patch2;
    ctx.beginPath();
    ctx.ellipse(12, -16, 7, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Chef Hat (Toque)
    ctx.fillStyle = skin.hat;
    ctx.beginPath();
    ctx.arc(-9, -31, 9, 0, Math.PI * 2);
    ctx.arc(0, -35, 11, 0, Math.PI * 2);
    ctx.arc(9, -31, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -16, -29, 32, 10, 4);
    ctx.fillStyle = skin.hat;
    ctx.fill();
    ctx.stroke();

    // Face eyes & mouth
    var blink = (timeSec % 4.2) > 4.05 && mood !== 'cheer';
    ctx.strokeStyle = '#3C251C';
    ctx.fillStyle = '#3C251C';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';

    if (mood === 'cheer') {
      // Happy arc eyes ^ ^
      ctx.beginPath();
      ctx.arc(-10, -4, 5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(10, -4, 5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (blink) {
      ctx.beginPath();
      ctx.moveTo(-14, -4); ctx.lineTo(-6, -4);
      ctx.moveTo(6, -4); ctx.lineTo(14, -4);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-10, -5, 3.4, 0, Math.PI * 2);
      ctx.arc(10, -5, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-11.2, -6.2, 1.3, 0, Math.PI * 2);
      ctx.arc(8.8, -6.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cheeks
    ctx.fillStyle = skin.cheek;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(-16, 1, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 1, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Nose & cute cat mouth
    ctx.fillStyle = '#E06D77';
    ctx.beginPath();
    ctx.moveTo(-2.5, -1); ctx.lineTo(2.5, -1); ctx.lineTo(0, 2); ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#3C251C';
    ctx.lineWidth = 2;
    if (mood === 'worried') {
      ctx.beginPath();
      ctx.arc(0, 7, 4, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      // Sweat drop
      ctx.fillStyle = '#58C4F6';
      ctx.beginPath();
      ctx.moveTo(22, -16);
      ctx.quadraticCurveTo(27, -8, 22, -6);
      ctx.quadraticCurveTo(17, -8, 22, -16);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-3, 3, 3, 0.1, Math.PI - 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(3, 3, 3, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawEmblem(ctx, emblem, r) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = Math.max(1.8, r * 0.15);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (emblem === 'spiral') {
      ctx.beginPath();
      for (var a = 0; a < Math.PI * 3.1; a += 0.25) {
        var rad = (a / (Math.PI * 3.1)) * r * 0.56;
        var px = Math.cos(a) * rad;
        var py = Math.sin(a) * rad;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (emblem === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, r * 0.36);
      ctx.quadraticCurveTo(-r * 0.42, -r * 0.42, r * 0.44, -r * 0.4);
      ctx.quadraticCurveTo(r * 0.42, r * 0.42, -r * 0.42, r * 0.36);
      ctx.fill();
      ctx.strokeStyle = 'rgba(46,142,97,0.75)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, r * 0.3);
      ctx.lineTo(r * 0.25, -r * 0.25);
      ctx.stroke();
    } else if (emblem === 'star') {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var ang = -Math.PI / 2 + i * (Math.PI / 5);
        var rr = (i % 2 === 0) ? r * 0.52 : r * 0.24;
        var sx = Math.cos(ang) * rr;
        var sy = Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
    } else if (emblem === 'flower') {
      for (var p = 0; p < 5; p++) {
        var pa = p * (Math.PI * 2 / 5) - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(pa) * r * 0.28, Math.sin(pa) * r * 0.28, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6E42CC';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (emblem === 'drop') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.quadraticCurveTo(r * 0.48, r * 0.08, 0, r * 0.48);
      ctx.quadraticCurveTo(-r * 0.48, r * 0.08, 0, -r * 0.5);
      ctx.fill();
    } else {
      // paw
      ctx.beginPath();
      ctx.ellipse(0, r * 0.18, r * 0.3, r * 0.23, 0, 0, Math.PI * 2);
      ctx.fill();
      var toes = [[-0.3, -0.15], [0, -0.3], [0.3, -0.15]];
      for (var t = 0; t < toes.length; t++) {
        ctx.beginPath();
        ctx.arc(toes[t][0] * r, toes[t][1] * r, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBolt(ctx, x, y, r, colorId, opts) {
    opts = opts || {};
    var c = BOLT_COLORS[colorId % BOLT_COLORS.length];
    var blocked = !!opts.blocked;
    var hover = !!opts.hover;
    var spin = opts.spin || 0;
    var shakeX = opts.shakeX || 0;

    ctx.save();
    ctx.translate(x + shakeX, y);
    if (spin) ctx.rotate(spin);

    if (blocked) {
      ctx.globalAlpha = 0.56;
    }

    // Drop shadow
    ctx.fillStyle = 'rgba(54, 30, 16, 0.28)';
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 1.02, 0, Math.PI * 2);
    ctx.fill();

    // Accessible pulse ring
    if (!blocked && hover) {
      ctx.strokeStyle = '#FFF9D6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer scalloped/metallic clip rim
    ctx.fillStyle = c.dark;
    ctx.strokeStyle = c.rim;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Main glossy cap
    var grad = ctx.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.12, 0, 0, r * 0.92);
    grad.addColorStop(0, c.light);
    grad.addColorStop(0.45, c.fill);
    grad.addColorStop(1, c.dark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -r * 0.04, r * 0.84, 0, Math.PI * 2);
    ctx.fill();

    // Emblem
    drawEmblem(ctx, c.emblem, r * 0.88);

    // Specular shine dot
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.38, r * 0.2, r * 0.11, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Blocked frosted overlay badge
    if (blocked) {
      ctx.fillStyle = 'rgba(255, 250, 244, 0.34)';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPlate(ctx, px, py, pw, ph, layer, theme, alpha, offsetY, tilt) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px + pw * 0.5, py + ph * 0.5 + (offsetY || 0));
    if (tilt) ctx.rotate(tilt);

    var lx = -pw * 0.5;
    var ly = -ph * 0.5;
    var rad = Math.min(18, Math.min(pw, ph) * 0.22);

    // Elevation shadow scales with layer
    ctx.fillStyle = 'rgba(54, 30, 16, ' + (0.14 + layer * 0.04) + ')';
    roundRect(ctx, lx + 2, ly + 5 + layer * 1.5, pw, ph, rad);
    ctx.fill();

    // Translucent frosted bento lid tint (slight color shift per layer for instant depth readability)
    var base = theme.plateTint;
    var layerShades = [
      'rgba(' + base[0] + ',' + base[1] + ',' + base[2] + ', 0.88)',
      'rgba(255, 238, 214, 0.82)',
      'rgba(232, 246, 235, 0.80)',
      'rgba(255, 232, 240, 0.78)'
    ];
    ctx.fillStyle = layerShades[layer % layerShades.length];
    roundRect(ctx, lx, ly, pw, ph, rad);
    ctx.fill();

    // Inner sheen band
    ctx.save();
    roundRect(ctx, lx, ly, pw, ph, rad);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + pw * 0.65, ly);
    ctx.lineTo(lx + pw * 0.35, ly + ph);
    ctx.lineTo(lx, ly + ph);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rim stroke
    var rimColors = ['#B57E4C', '#C47755', '#689E7A', '#B56B85'];
    ctx.strokeStyle = rimColors[layer % rimColors.length];
    ctx.lineWidth = 2.6;
    roundRect(ctx, lx, ly, pw, ph, rad);
    ctx.stroke();

    // Subtle corner inner bevel
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, lx + 3, ly + 3, pw - 6, ph - 6, Math.max(4, rad - 3));
    ctx.stroke();

    ctx.restore();
  }

  function drawTray(ctx, x, y, w, h, tray, theme) {
    var c = BOLT_COLORS[tray.colorId % BOLT_COLORS.length];
    ctx.save();
    var slideX = tray.slideOffset || 0;
    ctx.translate(x + slideX, y);

    // Shadow
    ctx.fillStyle = 'rgba(54, 30, 16, 0.18)';
    roundRect(ctx, 2, 4, w, h, 14);
    ctx.fill();

    // Tray body
    ctx.fillStyle = '#FFFDF9';
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 2.8;
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.fill();
    ctx.stroke();

    // Colored header bar
    ctx.save();
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.clip();
    ctx.fillStyle = c.fill;
    ctx.fillRect(0, 0, w, h * 0.34);
    ctx.restore();

    // Header rim line
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(2, h * 0.34);
    ctx.lineTo(w - 2, h * 0.34);
    ctx.stroke();

    // Mini color emblem in header center
    ctx.save();
    ctx.translate(w * 0.5, h * 0.17);
    drawEmblem(ctx, c.emblem, Math.min(11, h * 0.16));
    ctx.restore();

    // 3 circular slots
    var slotR = Math.min(h * 0.24, (w - 24) / 7.2);
    var slotY = h * 0.67;
    for (var s = 0; s < 3; s++) {
      var sx = w * (0.21 + s * 0.29);
      ctx.fillStyle = 'rgba(120, 80, 50, 0.14)';
      ctx.strokeStyle = 'rgba(120, 80, 50, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, slotY, slotR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (s < tray.filled) {
        drawBolt(ctx, sx, slotY, slotR * 0.96, tray.colorId, {});
      }
    }

    ctx.restore();
  }

  function drawDock(ctx, x, y, w, h, dockCapacity, dockBolts, theme, timeSec) {
    ctx.save();
    // Wooden dock bar
    ctx.fillStyle = theme.dockBg;
    ctx.strokeStyle = theme.boxOuter;
    ctx.lineWidth = 2.8;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();

    var warn = dockBolts.length >= dockCapacity - 1;
    if (warn) {
      var pulse = 0.2 + 0.2 * Math.sin(timeSec * 8);
      ctx.strokeStyle = 'rgba(230, 62, 48, ' + (0.5 + pulse) + ')';
      ctx.lineWidth = 3.2;
      roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 18);
      ctx.stroke();
    }

    var pad = 10;
    var gap = 8;
    var slotW = (w - pad * 2 - gap * (dockCapacity - 1)) / dockCapacity;
    var slotR = Math.min(h * 0.36, slotW * 0.42);
    var cy = y + h * 0.5;

    for (var i = 0; i < dockCapacity; i++) {
      var cx = x + pad + slotW * 0.5 + i * (slotW + gap);
      ctx.fillStyle = theme.dockSlot;
      ctx.beginPath();
      ctx.arc(cx, cy, slotR + 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, slotR + 3, 0, Math.PI * 2);
      ctx.stroke();

      if (i < dockBolts.length) {
        drawBolt(ctx, cx, cy, slotR * 0.96, dockBolts[i].colorId, {});
      }
    }

    ctx.restore();
  }

  global.BentoArt = {
    BOLT_COLORS: BOLT_COLORS,
    CAT_SKINS: CAT_SKINS,
    COUNTER_THEMES: COUNTER_THEMES,
    getSkin: getSkin,
    getTheme: getTheme,
    roundRect: roundRect,
    drawBackground: drawBackground,
    drawCatChef: drawCatChef,
    drawBolt: drawBolt,
    drawPlate: drawPlate,
    drawTray: drawTray,
    drawDock: drawDock
  };
})(window);
