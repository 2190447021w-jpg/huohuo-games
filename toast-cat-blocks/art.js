/* Toast Cat Blocks - Procedural Kawaii Bakery Canvas 2D Art */
(function (global) {
  'use strict';

  var FLAVORS = [
    {
      id: 'butter',
      en: 'Golden Butter Toast',
      zh: '黄金黄油吐司',
      crust: '#c97b32',
      crustDark: '#9e581b',
      fill: '#ffd98a',
      fillTop: '#fff0c4',
      accent: '#fff9e6',
      crumb: '#f2b857'
    },
    {
      id: 'strawberry',
      en: 'Strawberry Jam',
      zh: '草莓果酱吐司',
      crust: '#b95367',
      crustDark: '#8c3547',
      fill: '#ff93ac',
      fillTop: '#ffc4d3',
      accent: '#ffeef2',
      crumb: '#e35c7b'
    },
    {
      id: 'matcha',
      en: 'Matcha Cream',
      zh: '宇治抹茶奶油',
      crust: '#5c8c4c',
      crustDark: '#3f6933',
      fill: '#9bd882',
      fillTop: '#cbf0b8',
      accent: '#f4fff0',
      crumb: '#63a852'
    },
    {
      id: 'waffle',
      en: 'Honey Waffle',
      zh: '蜂蜜格纹松饼',
      crust: '#b87a24',
      crustDark: '#8a5712',
      fill: '#f7c152',
      fillTop: '#ffe394',
      accent: '#fff7d6',
      crumb: '#d48b20'
    },
    {
      id: 'blueberry',
      en: 'Blueberry Glaze',
      zh: '蓝莓糖霜吐司',
      crust: '#5664a8',
      crustDark: '#3a4680',
      fill: '#91a4f5',
      fillTop: '#c4d0ff',
      accent: '#f0f4ff',
      crumb: '#596bd1'
    },
    {
      id: 'chocolate',
      en: 'Chocolate Ganache',
      zh: '浓郁可可甘纳许',
      crust: '#5c3422',
      crustDark: '#3d2013',
      fill: '#995c3f',
      fillTop: '#c48466',
      accent: '#ffe5d1',
      crumb: '#6e3c25'
    }
  ];

  var SKINS = [
    {
      id: 'cream',
      en: 'Cream Baker',
      zh: '奶油主厨喵',
      price: 0,
      fur: '#fff5e4',
      earInner: '#ffb6c1',
      stripe: '#e6c29a',
      apron: '#e87a4a',
      hat: '#ffffff',
      hatBand: '#e87a4a',
      cheek: '#ff9ca8'
    },
    {
      id: 'calico',
      en: 'Calico Pastry',
      zh: '三花烘焙喵',
      price: 120,
      fur: '#fff8ef',
      earInner: '#ffadba',
      stripe: '#d97a3a',
      spotDark: '#573b2c',
      apron: '#e86882',
      hat: '#fffdf8',
      hatBand: '#e86882',
      cheek: '#ff97a6'
    },
    {
      id: 'matcha_cat',
      en: 'Matcha Mochi',
      zh: '抹茶团子喵',
      price: 200,
      fur: '#e9f7df',
      earInner: '#ffb8c4',
      stripe: '#7ec46c',
      apron: '#5c9e50',
      hat: '#ffffff',
      hatBand: '#7ec46c',
      cheek: '#ff9eaa'
    },
    {
      id: 'tuxedo',
      en: 'Tuxedo Chef',
      zh: '礼服大厨喵',
      price: 300,
      fur: '#463f4a',
      muzzle: '#fff8f0',
      earInner: '#ff9eb0',
      stripe: '#2e2932',
      apron: '#f2b844',
      hat: '#ffffff',
      hatBand: '#f2b844',
      cheek: '#ff8da1'
    },
    {
      id: 'ginger',
      en: 'Royal Ginger',
      zh: '皇家橘猫主厨',
      price: 420,
      fur: '#ffc478',
      earInner: '#ff9db0',
      stripe: '#d97b29',
      apron: '#7a5cc7',
      hat: '#fff9e6',
      hatBand: '#f5b73b',
      cheek: '#ff8c94'
    }
  ];

  var THEMES = [
    {
      id: 'oak',
      en: 'Warm Oak',
      zh: '暖木烘焙盘',
      price: 0,
      bgTop: '#fff7e8',
      bgBottom: '#f7dec0',
      awningA: '#eb7d4b',
      awningB: '#fff6ea',
      trayOuter: '#a66332',
      trayInner: '#cf8c54',
      trayBorder: '#7a441e',
      slotFill: '#b97843',
      slotInner: '#a86936',
      rackBg: '#f3d4ae',
      rackBorder: '#cf9b66',
      glow: '#ffe066'
    },
    {
      id: 'patisserie',
      en: 'Berry Patisserie',
      zh: '草莓甜品屋',
      price: 140,
      bgTop: '#fff2f5',
      bgBottom: '#fbd4df',
      awningA: '#e86884',
      awningB: '#fff7f9',
      trayOuter: '#b8687a',
      trayInner: '#df93a5',
      trayBorder: '#874353',
      slotFill: '#ca7d90',
      slotInner: '#ba6c7f',
      rackBg: '#f9d0dc',
      rackBorder: '#d78a9f',
      glow: '#fff08a'
    },
    {
      id: 'matcha_house',
      en: 'Matcha Tea House',
      zh: '抹茶和风茶屋',
      price: 220,
      bgTop: '#f3faee',
      bgBottom: '#d7eccb',
      awningA: '#65a858',
      awningB: '#f8fff4',
      trayOuter: '#6e8c56',
      trayInner: '#94b378',
      trayBorder: '#4c6638',
      slotFill: '#81a066',
      slotInner: '#729058',
      rackBg: '#d8ebc9',
      rackBorder: '#8fb075',
      glow: '#fff280'
    },
    {
      id: 'honey',
      en: 'Honey Waffle',
      zh: '蜂蜜松饼屋',
      price: 320,
      bgTop: '#fff9e0',
      bgBottom: '#fce29d',
      awningA: '#e69b24',
      awningB: '#fffbed',
      trayOuter: '#b5741d',
      trayInner: '#d99838',
      trayBorder: '#82500e',
      slotFill: '#c48428',
      slotInner: '#b3741e',
      rackBg: '#fae09c',
      rackBorder: '#d49535',
      glow: '#ffffff'
    },
    {
      id: 'cocoa',
      en: 'Midnight Cocoa',
      zh: '深夜可可工坊',
      price: 450,
      bgTop: '#f3e7df',
      bgBottom: '#d9c0b0',
      awningA: '#693f2d',
      awningB: '#f7ece4',
      trayOuter: '#543123',
      trayInner: '#7a4d3a',
      trayBorder: '#361c12',
      slotFill: '#663e2d',
      slotInner: '#573324',
      rackBg: '#dfc6b6',
      rackBorder: '#8f604b',
      glow: '#ffd66b'
    }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function drawBlock(ctx, x, y, size, flavorIndex, alpha, highlightGlow) {
    var fl = FLAVORS[flavorIndex % FLAVORS.length];
    var r = Math.max(4, size * 0.22);
    ctx.save();
    if (alpha != null && alpha < 1) ctx.globalAlpha = alpha;

    // Drop shadow
    ctx.fillStyle = 'rgba(72, 36, 12, 0.22)';
    roundRect(ctx, x + 1, y + 2.5, size - 2, size - 1.5, r);
    ctx.fill();

    // Outer toasted crust
    ctx.fillStyle = fl.crust;
    roundRect(ctx, x, y, size, size, r);
    ctx.fill();

    // Bottom crust bevel
    ctx.fillStyle = fl.crustDark;
    roundRect(ctx, x + 1, y + size * 0.72, size - 2, size * 0.28, r * 0.7);
    ctx.fill();

    // Inner soft pastry body
    var pad = Math.max(2, size * 0.09);
    var grad = ctx.createLinearGradient(x, y + pad, x, y + size - pad);
    grad.addColorStop(0, fl.fillTop);
    grad.addColorStop(1, fl.fill);
    ctx.fillStyle = grad;
    roundRect(ctx, x + pad, y + pad, size - pad * 2, size - pad * 2.1, r * 0.72);
    ctx.fill();

    // Flavor-specific kawaii texture details
    var cx = x + size * 0.5;
    var cy = y + size * 0.5;
    if (fl.id === 'butter') {
      // Melting butter pat
      ctx.fillStyle = '#fff5ad';
      roundRect(ctx, cx - size * 0.16, cy - size * 0.14, size * 0.32, size * 0.28, size * 0.06);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,123,50,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (fl.id === 'strawberry') {
      // Jam heart/swirl & tiny berry seeds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(cx - size * 0.12, cy - size * 0.08, size * 0.07, 0, Math.PI * 2);
      ctx.arc(cx + size * 0.13, cy + size * 0.1, size * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fl.crumb;
      ctx.beginPath();
      ctx.arc(cx + size * 0.12, cy - size * 0.1, size * 0.045, 0, Math.PI * 2);
      ctx.arc(cx - size * 0.1, cy + size * 0.13, size * 0.04, 0, Math.PI * 2);
      ctx.fill();
    } else if (fl.id === 'matcha') {
      // Whipped cream dollop
      ctx.fillStyle = fl.accent;
      ctx.beginPath();
      ctx.arc(cx, cy + size * 0.02, size * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c9e47';
      ctx.beginPath();
      ctx.ellipse(cx + size * 0.08, cy - size * 0.1, size * 0.08, size * 0.04, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (fl.id === 'waffle') {
      // Waffle pockets
      ctx.fillStyle = 'rgba(184, 122, 36, 0.36)';
      var p = size * 0.15;
      roundRect(ctx, cx - p * 1.25, cy - p * 1.25, p, p, 2); ctx.fill();
      roundRect(ctx, cx + p * 0.25, cy - p * 1.25, p, p, 2); ctx.fill();
      roundRect(ctx, cx - p * 1.25, cy + p * 0.25, p, p, 2); ctx.fill();
      roundRect(ctx, cx + p * 0.25, cy + p * 0.25, p, p, 2); ctx.fill();
    } else if (fl.id === 'blueberry') {
      // Cute blueberry dots
      ctx.fillStyle = '#4755a6';
      ctx.beginPath();
      ctx.arc(cx - size * 0.12, cy + size * 0.05, size * 0.075, 0, Math.PI * 2);
      ctx.arc(cx + size * 0.11, cy - size * 0.04, size * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - size * 0.14, cy + size * 0.02, size * 0.025, 0, Math.PI * 2);
      ctx.arc(cx + size * 0.09, cy - size * 0.06, size * 0.02, 0, Math.PI * 2);
      ctx.fill();
    } else if (fl.id === 'chocolate') {
      // Chocolate drizzle wave + pastel sprinkles
      ctx.strokeStyle = '#4c2615';
      ctx.lineWidth = Math.max(1.5, size * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + size * 0.22, cy - size * 0.05);
      ctx.quadraticCurveTo(cx, cy - size * 0.2, x + size * 0.78, cy - size * 0.04);
      ctx.moveTo(x + size * 0.24, cy + size * 0.12);
      ctx.quadraticCurveTo(cx, cy + size * 0.24, x + size * 0.76, cy + size * 0.11);
      ctx.stroke();
      ctx.fillStyle = '#ffd97d';
      ctx.fillRect(cx - size * 0.14, cy - size * 0.18, size * 0.09, size * 0.045);
      ctx.fillStyle = '#ff9cb3';
      ctx.fillRect(cx + size * 0.06, cy + size * 0.03, size * 0.09, size * 0.045);
    }

    // Glossy top-left shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    roundRect(ctx, x + pad + 2, y + pad + 1.5, size * 0.34, Math.max(2.5, size * 0.11), 4);
    ctx.fill();

    // Line-clear hover highlight glow
    if (highlightGlow) {
      ctx.strokeStyle = '#fff9c4';
      ctx.lineWidth = 2.6;
      roundRect(ctx, x + 1.2, y + 1.2, size - 2.4, size - 2.4, r);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 248, 175, 0.32)';
      roundRect(ctx, x + 1.2, y + 1.2, size - 2.4, size - 2.4, r);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawCatBaker(ctx, cx, cy, scale, skinId, t, cheerTimer) {
    var skin = SKINS[0];
    for (var i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === skinId) { skin = SKINS[i]; break; }
    }
    var cheering = cheerTimer > 0;
    var bob = cheering ? Math.abs(Math.sin(t * 14)) * -8 : Math.sin(t * 3.1) * 2.5;
    var blink = !cheering && (Math.sin(t * 1.6) > 0.96);

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(scale, scale);

    // Body / Apron
    ctx.fillStyle = skin.fur;
    roundRect(ctx, -26, 8, 52, 34, 16);
    ctx.fill();
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Apron
    ctx.fillStyle = skin.apron;
    roundRect(ctx, -18, 14, 36, 28, 10);
    ctx.fill();
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Tiny pocket on apron
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    roundRect(ctx, -8, 25, 16, 9, 4);
    ctx.fill();

    // Paws (raised when cheering!)
    var pawY = cheering ? 4 : 22;
    var pawOffset = cheering ? 31 : 24;
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.arc(-pawOffset, pawY, 8.5, 0, Math.PI * 2);
    ctx.arc(pawOffset, pawY, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Tiny wooden whisk in right paw
    ctx.save();
    ctx.translate(pawOffset + 3, pawY - 2);
    ctx.rotate(cheering ? -0.45 : -0.2);
    ctx.strokeStyle = '#a66332';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.strokeStyle = '#8b95a5';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -18, 4.5, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Ears
    ctx.fillStyle = skin.fur;
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2.2;
    // Left ear
    ctx.beginPath();
    ctx.moveTo(-22, -14);
    ctx.lineTo(-27, -34);
    ctx.lineTo(-8, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right ear
    ctx.beginPath();
    ctx.moveTo(22, -14);
    ctx.lineTo(27, -34);
    ctx.lineTo(8, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ears
    ctx.fillStyle = skin.earInner;
    ctx.beginPath();
    ctx.moveTo(-19, -17);
    ctx.lineTo(-23, -29);
    ctx.lineTo(-12, -23);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(19, -17);
    ctx.lineTo(23, -29);
    ctx.lineTo(12, -23);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.ellipse(0, -6, 28, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Calico patch or forehead stripes
    if (skin.spotDark) {
      ctx.fillStyle = skin.stripe;
      ctx.beginPath();
      ctx.arc(-15, -16, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.spotDark;
      ctx.beginPath();
      ctx.arc(16, -15, 7.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = skin.stripe;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5, -24); ctx.lineTo(-5, -18);
      ctx.moveTo(0, -25); ctx.lineTo(0, -17);
      ctx.moveTo(5, -24); ctx.lineTo(5, -18);
      ctx.stroke();
    }

    if (skin.muzzle) {
      ctx.fillStyle = skin.muzzle;
      ctx.beginPath();
      ctx.ellipse(0, 3, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chef Hat (toque)
    ctx.fillStyle = skin.hat;
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-9, -35, 9, 0, Math.PI * 2);
    ctx.arc(0, -39, 10.5, 0, Math.PI * 2);
    ctx.arc(9, -35, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin.hat;
    roundRect(ctx, -14, -34, 28, 11, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin.hatBand;
    ctx.fillRect(-13, -27, 26, 4);

    // Eyes
    ctx.strokeStyle = '#3d2415';
    ctx.fillStyle = '#3d2415';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    if (cheering) {
      // Happy ^ ^ eyes
      ctx.beginPath();
      ctx.arc(-10, -5, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(10, -5, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (blink) {
      ctx.beginPath();
      ctx.moveTo(-14, -6); ctx.lineTo(-6, -6);
      ctx.moveTo(6, -6); ctx.lineTo(14, -6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-10, -6, 3.6, 0, Math.PI * 2);
      ctx.arc(10, -6, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-11.2, -7.2, 1.3, 0, Math.PI * 2);
      ctx.arc(8.8, -7.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rosy cheeks
    ctx.fillStyle = skin.cheek;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(-16, 1, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(16, 1, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Nose & cute w-mouth
    ctx.fillStyle = '#e86882';
    ctx.beginPath();
    ctx.moveTo(-3, -1);
    ctx.lineTo(3, -1);
    ctx.lineTo(0, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4d2e1b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-5, 4);
    ctx.quadraticCurveTo(-2.5, 7, 0, 4);
    ctx.quadraticCurveTo(2.5, 7, 5, 4);
    ctx.stroke();

    // Cheer sparkles
    if (cheering) {
      ctx.fillStyle = '#ffd54f';
      var sp = Math.sin(t * 16) * 3;
      drawStar(ctx, -36, -24 + sp, 6);
      drawStar(ctx, 36, -26 - sp, 7);
    }

    ctx.restore();
  }

  function drawStar(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var rad = i % 2 === 0 ? r : r * 0.38;
      var ang = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function getTheme(id) {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i];
    }
    return THEMES[0];
  }

  function drawAwning(ctx, w, h, theme) {
    var stripes = 10;
    var sw = w / stripes;
    for (var i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? theme.awningA : theme.awningB;
      ctx.fillRect(i * sw, 0, sw + 0.5, h - 10);
      ctx.beginPath();
      ctx.arc(i * sw + sw / 2, h - 10, sw / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(77, 46, 27, 0.1)';
    ctx.fillRect(0, h - 10, w, 3);
  }

  function drawThemePreview(ctx, w, h, theme) {
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    drawAwning(ctx, w, 16, theme);
    ctx.fillStyle = theme.trayOuter;
    roundRect(ctx, 10, 22, w - 20, h - 30, 8);
    ctx.fill();
    ctx.fillStyle = theme.trayInner;
    roundRect(ctx, 14, 26, w - 28, h - 38, 5);
    ctx.fill();
    drawBlock(ctx, 18, 30, 13, 0);
    drawBlock(ctx, 33, 30, 13, 1);
    drawBlock(ctx, 18, 45, 13, 2);
  }

  global.ToastArt = {
    FLAVORS: FLAVORS,
    SKINS: SKINS,
    THEMES: THEMES,
    roundRect: roundRect,
    drawBlock: drawBlock,
    drawCatBaker: drawCatBaker,
    drawStar: drawStar,
    drawAwning: drawAwning,
    drawThemePreview: drawThemePreview,
    getTheme: getTheme
  };
})(window);
