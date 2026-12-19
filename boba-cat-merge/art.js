/* Boba Cat Merge: Tea Shop — Procedural Canvas 2D Art & Themes */
(function (global) {
  'use strict';

  var TIERS = [
    { tier: 0, r: 17, points: 2,   coins: 1,  en: 'Tapioca Pearl',      zh: '波霸珍珠',   fill: '#3c251d', rim: '#24140f', accent: '#c98a5b' },
    { tier: 1, r: 23, points: 6,   coins: 1,  en: 'Matcha Cube',        zh: '抹茶冻',     fill: '#78b865', rim: '#4b823c', accent: '#d8f2be' },
    { tier: 2, r: 29, points: 12,  coins: 2,  en: 'Strawberry',         zh: '草莓果粒',   fill: '#f15b72', rim: '#c0314b', accent: '#ffd966' },
    { tier: 3, r: 36, points: 24,  coins: 3,  en: 'Mango Pudding',      zh: '芒果布丁',   fill: '#ffb938', rim: '#d97a16', accent: '#fff1b8' },
    { tier: 4, r: 44, points: 45,  coins: 5,  en: 'Cream Puff',         zh: '泡芙球',     fill: '#eab26f', rim: '#b87634', accent: '#fff7e8' },
    { tier: 5, r: 53, points: 80,  coins: 8,  en: 'Taro Ball',          zh: '芋圆',       fill: '#b58be6', rim: '#7e53b8', accent: '#f3e5ff' },
    { tier: 6, r: 63, points: 140, coins: 12, en: 'Mini Milk Tea',      zh: '迷你奶茶',   fill: '#e3b282', rim: '#9e683b', accent: '#fff3e2' },
    { tier: 7, r: 74, points: 240, coins: 18, en: 'Sakura Latte',       zh: '樱花拿铁',   fill: '#ffadc4', rim: '#d46688', accent: '#fff0f5' },
    { tier: 8, r: 86, points: 420, coins: 28, en: 'Royal Boba Cup',     zh: '皇家波霸杯', fill: '#d6934c', rim: '#7c4319', accent: '#ffd863' },
    { tier: 9, r: 98, points: 800, coins: 50, en: 'Golden Cat Parfait', zh: '黄金猫咪圣代', fill: '#ffd35c', rim: '#c47c14', accent: '#fff9db' },
  ];

  var CAT_SKINS = [
    { id: 'calico', en: 'Mochi Calico',    zh: '三花店长',   price: 0,   body: '#fff6ea', ear: '#f4a261', patch: '#e76f51', apron: '#e77b8b', cheek: '#ff9eb5' },
    { id: 'tuxedo', en: 'Espresso Tuxedo', zh: '奶牛咖啡师', price: 120, body: '#3a3438', ear: '#231f22', patch: '#fffaf4', apron: '#d98a3c', cheek: '#ff9eb5' },
    { id: 'matcha', en: 'Matcha Tabby',    zh: '抹茶虎斑',   price: 250, body: '#d8ecc8', ear: '#83b86b', patch: '#5d9349', apron: '#6ab586', cheek: '#ffa6b8' },
    { id: 'sakura', en: 'Sakura Ragdoll',  zh: '樱花布偶',   price: 450, body: '#ffeef4', ear: '#f497b6', patch: '#f9bfd3', apron: '#ff7b9c', cheek: '#ff7b9c' },
    { id: 'golden', en: 'Royal Gold Cat',  zh: '黄金招财猫', price: 800, body: '#ffe07d', ear: '#f0a729', patch: '#fff5c4', apron: '#d94c5a', cheek: '#ff8a8a' },
  ];

  var SHOP_THEMES = [
    { id: 'classic', en: 'Brown Sugar Cafe', zh: '黑糖奶茶铺', price: 0,   bgTop: '#fff7ee', bgBot: '#f5dfc7', wallStripe: 'rgba(229,188,148,0.22)', counter: '#c98c58', counterTop: '#dfaa77', cupTint: 'rgba(255,250,244,0.42)', cupRim: '#d9a476', dot: '#f1c29b' },
    { id: 'sakura',  en: 'Sakura Tea House', zh: '樱花茶室',   price: 150, bgTop: '#fff2f7', bgBot: '#f9d8e5', wallStripe: 'rgba(242,163,190,0.20)', counter: '#d98ca4', counterTop: '#ecacc0', cupTint: 'rgba(255,246,250,0.46)', cupRim: '#e091ab', dot: '#f7b2c8' },
    { id: 'matcha',  en: 'Kyoto Matcha Bar', zh: '京都抹茶屋', price: 300, bgTop: '#f3faed', bgBot: '#d9edc9', wallStripe: 'rgba(130,185,108,0.18)', counter: '#8aa86f', counterTop: '#a8c68c', cupTint: 'rgba(247,255,242,0.45)', cupRim: '#83ab67', dot: '#b6d89c' },
    { id: 'night',   en: 'Starry Night Boba',zh: '星空夜市摊', price: 500, bgTop: '#262344', bgBot: '#3d3363', wallStripe: 'rgba(140,130,210,0.14)', counter: '#4e3c6b', counterTop: '#6c5691', cupTint: 'rgba(225,220,255,0.20)', cupRim: '#9d8fd1', dot: '#ffd87a' },
    { id: 'royal',   en: 'Golden Cat Palace',zh: '黄金猫咪殿', price: 900, bgTop: '#fff8de', bgBot: '#f5d98e', wallStripe: 'rgba(230,178,65,0.20)', counter: '#c4832c', counterTop: '#e3a749', cupTint: 'rgba(255,252,235,0.46)', cupRim: '#d99a2b', dot: '#ffcf5c' },
  ];

  function getSkin(id) {
    for (var i = 0; i < CAT_SKINS.length; i++) if (CAT_SKINS[i].id === id) return CAT_SKINS[i];
    return CAT_SKINS[0];
  }

  function getTheme(id) {
    for (var i = 0; i < SHOP_THEMES.length; i++) if (SHOP_THEMES[i].id === id) return SHOP_THEMES[i];
    return SHOP_THEMES[0];
  }

  function drawKawaiiFace(ctx, r, opts) {
    opts = opts || {};
    var yOff = opts.yOff || 0;
    var eyeColor = opts.eyeColor || '#3a2117';
    var eyeSpread = r * (opts.spread || 0.30);
    var eyeR = Math.max(1.8, r * (opts.eyeScale || 0.095));

    // Rosy cheeks
    ctx.fillStyle = opts.cheek || 'rgba(255, 130, 155, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-eyeSpread * 1.25, yOff + r * 0.14, eyeR * 1.35, eyeR * 0.85, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeSpread * 1.25, yOff + r * 0.14, eyeR * 1.35, eyeR * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = eyeColor;
    ctx.strokeStyle = eyeColor;
    ctx.lineWidth = Math.max(1.5, r * 0.055);
    ctx.lineCap = 'round';

    if (opts.happy) {
      ctx.beginPath();
      ctx.arc(-eyeSpread, yOff, eyeR * 1.15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeSpread, yOff, eyeR * 1.15, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-eyeSpread, yOff, eyeR, 0, Math.PI * 2);
      ctx.arc(eyeSpread, yOff, eyeR, 0, Math.PI * 2);
      ctx.fill();
      // Eye sparkles
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-eyeSpread - eyeR * 0.3, yOff - eyeR * 0.3, eyeR * 0.38, 0, Math.PI * 2);
      ctx.arc(eyeSpread - eyeR * 0.3, yOff - eyeR * 0.3, eyeR * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute cat/smile mouth
    ctx.strokeStyle = eyeColor;
    ctx.lineWidth = Math.max(1.4, r * 0.05);
    ctx.beginPath();
    if (opts.catMouth) {
      ctx.arc(-eyeR * 0.55, yOff + r * 0.13, eyeR * 0.55, 0.1, Math.PI - 0.1);
      ctx.arc(eyeR * 0.55, yOff + r * 0.13, eyeR * 0.55, 0.1, Math.PI - 0.1);
    } else {
      ctx.arc(0, yOff + r * 0.08, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    ctx.stroke();
  }

  function drawTierItem(ctx, tierIdx, x, y, r, angle, scale) {
    var t = TIERS[Math.max(0, Math.min(TIERS.length - 1, tierIdx))];
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (scale && scale !== 1) ctx.scale(scale, scale);

    // Base soft circle shadow/outline
    var grad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    grad.addColorStop(0, t.accent);
    grad.addColorStop(0.38, t.fill);
    grad.addColorStop(1, t.rim);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp rim stroke
    ctx.lineWidth = Math.max(1.6, r * 0.065);
    ctx.strokeStyle = t.rim;
    ctx.stroke();

    // Tier-specific kawaii dessert & boba details
    if (tierIdx === 0) {
      // 1. Tapioca Pearl: glossy caramel shine
      ctx.fillStyle = 'rgba(255, 240, 220, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.34, r * 0.24, r * 0.14, -0.6, 0, Math.PI * 2);
      ctx.fill();
      drawKawaiiFace(ctx, r, { eyeColor: '#fff3e2', yOff: r * 0.08, cheek: 'rgba(255,150,150,0.45)' });
    } else if (tierIdx === 1) {
      // 2. Matcha Cube: inner soft square jelly + tea leaf
      ctx.fillStyle = 'rgba(230, 255, 210, 0.35)';
      ctx.beginPath();
      ctx.roundRect(-r * 0.58, -r * 0.58, r * 1.16, r * 1.16, r * 0.26);
      ctx.fill();
      ctx.fillStyle = '#3d7a31';
      ctx.beginPath();
      ctx.ellipse(r * 0.18, -r * 0.68, r * 0.26, r * 0.12, -0.4, 0, Math.PI * 2);
      ctx.fill();
      drawKawaiiFace(ctx, r, { yOff: r * 0.06 });
    } else if (tierIdx === 2) {
      // 3. Strawberry: golden seeds + leafy crown
      ctx.fillStyle = '#ffe58a';
      var seeds = [[-0.45, -0.15], [0.46, -0.15], [-0.36, 0.42], [0.36, 0.42], [0, 0.58]];
      for (var i = 0; i < seeds.length; i++) {
        ctx.beginPath();
        ctx.ellipse(seeds[i][0] * r, seeds[i][1] * r, r * 0.05, r * 0.085, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#53a854';
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.62);
      ctx.quadraticCurveTo(0, -r * 0.32, r * 0.48, -r * 0.62);
      ctx.quadraticCurveTo(r * 0.18, -r * 0.96, 0, -r * 0.78);
      ctx.quadraticCurveTo(-r * 0.18, -r * 0.96, -r * 0.48, -r * 0.62);
      ctx.fill();
      drawKawaiiFace(ctx, r, { yOff: r * 0.06 });
    } else if (tierIdx === 3) {
      // 4. Mango Pudding: caramel glaze cap + glossy shine
      ctx.fillStyle = '#b95816';
      ctx.beginPath();
      ctx.arc(0, -r * 0.12, r * 0.88, Math.PI * 1.12, Math.PI * 1.88);
      ctx.quadraticCurveTo(r * 0.35, -r * 0.35, 0, -r * 0.42);
      ctx.quadraticCurveTo(-r * 0.35, -r * 0.35, -r * 0.8, -r * 0.46);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.56, r * 0.18, r * 0.09, -0.4, 0, Math.PI * 2);
      ctx.fill();
      drawKawaiiFace(ctx, r, { yOff: r * 0.12, happy: true });
    } else if (tierIdx === 4) {
      // 5. Cream Puff: whipped cream wave band
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, 0);
      for (var w = -0.9; w <= 0.92; w += 0.3) {
        ctx.quadraticCurveTo((w + 0.15) * r, r * 0.22, (w + 0.3) * r, 0);
      }
      ctx.lineTo(r * 0.92, -r * 0.15);
      ctx.lineTo(-r * 0.92, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      // Sugar sparkles on top
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.48, r * 0.06, 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.54, r * 0.05, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.65, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
      drawKawaiiFace(ctx, r, { yOff: r * 0.22, catMouth: true });
    } else if (tierIdx === 5) {
      // 6. Taro Ball: dreamy lavender mochi swirl
      ctx.strokeStyle = 'rgba(255, 245, 255, 0.55)';
      ctx.lineWidth = r * 0.11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.65, -Math.PI * 0.78, -Math.PI * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, Math.PI * 0.7, Math.PI * 1.15);
      ctx.stroke();
      drawKawaiiFace(ctx, r, { yOff: r * 0.04, catMouth: true });
    } else if (tierIdx === 6) {
      // 7. Mini Milk Tea: cute cup badge + straw + pearls at bottom
      ctx.fillStyle = '#fff5e7';
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 0.72, Math.PI, Math.PI * 2);
      ctx.fill();
      // Straw
      ctx.fillStyle = '#f17c8e';
      ctx.save();
      ctx.rotate(0.24);
      ctx.fillRect(-r * 0.09, -r * 0.92, r * 0.18, r * 0.55);
      ctx.restore();
      // Pearls at bottom
      ctx.fillStyle = '#3b241b';
      for (var p = -2; p <= 2; p++) {
        ctx.beginPath();
        ctx.arc(p * r * 0.22, r * 0.58 + (Math.abs(p) % 2) * r * 0.08, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      drawKawaiiFace(ctx, r, { yOff: r * 0.04, happy: true });
    } else if (tierIdx === 7) {
      // 8. Sakura Latte: pink cream swirl + cherry blossom petal
      ctx.fillStyle = '#fff5f9';
      ctx.beginPath();
      ctx.arc(0, -r * 0.34, r * 0.56, Math.PI, 0);
      ctx.arc(-r * 0.35, -r * 0.32, r * 0.26, Math.PI, 0);
      ctx.arc(r * 0.35, -r * 0.32, r * 0.26, Math.PI, 0);
      ctx.fill();
      // Sakura flower on top
      ctx.fillStyle = '#ff6d99';
      for (var s = 0; s < 5; s++) {
        var sa = (s * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(sa) * r * 0.14, -r * 0.56 + Math.sin(sa) * r * 0.14, r * 0.11, r * 0.07, sa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe36e';
      ctx.beginPath();
      ctx.arc(0, -r * 0.56, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
      drawKawaiiFace(ctx, r, { yOff: r * 0.15, catMouth: true });
    } else if (tierIdx === 8) {
      // 9. Royal Boba Cup: brown-sugar tiger stripes + golden crown + pearls
      ctx.strokeStyle = 'rgba(110, 52, 16, 0.38)';
      ctx.lineWidth = r * 0.1;
      ctx.lineCap = 'round';
      for (var st = -1; st <= 1; st += 2) {
        ctx.beginPath();
        ctx.moveTo(st * r * 0.72, -r * 0.25);
        ctx.quadraticCurveTo(st * r * 0.35, -r * 0.08, st * r * 0.65, r * 0.15);
        ctx.stroke();
      }
      // Pearls
      ctx.fillStyle = '#331d14';
      for (var rp = -2; rp <= 2; rp++) {
        ctx.beginPath();
        ctx.arc(rp * r * 0.21, r * 0.64, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Mini golden crown
      ctx.fillStyle = '#ffda54';
      ctx.strokeStyle = '#b87114';
      ctx.lineWidth = r * 0.04;
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.44);
      ctx.lineTo(-r * 0.42, -r * 0.76);
      ctx.lineTo(-r * 0.15, -r * 0.58);
      ctx.lineTo(0, -r * 0.84);
      ctx.lineTo(r * 0.15, -r * 0.58);
      ctx.lineTo(r * 0.42, -r * 0.76);
      ctx.lineTo(r * 0.34, -r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawKawaiiFace(ctx, r, { yOff: r * 0.08, happy: true, catMouth: true });
    } else {
      // 10. Golden Cat Parfait: halo glow + whipped cat ears + cherry + sparkle!
      ctx.strokeStyle = 'rgba(255, 250, 210, 0.85)';
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      // Cream cat silhouette inside
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      // Cat ears
      ctx.beginPath();
      ctx.moveTo(-r * 0.46, -r * 0.18);
      ctx.lineTo(-r * 0.52, -r * 0.64);
      ctx.lineTo(-r * 0.14, -r * 0.42);
      ctx.moveTo(r * 0.46, -r * 0.18);
      ctx.lineTo(r * 0.52, -r * 0.64);
      ctx.lineTo(r * 0.14, -r * 0.42);
      ctx.fill();
      // Pink inner ears
      ctx.fillStyle = '#ff9eb5';
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, -r * 0.25);
      ctx.lineTo(-r * 0.45, -r * 0.53);
      ctx.lineTo(-r * 0.22, -r * 0.38);
      ctx.moveTo(r * 0.42, -r * 0.25);
      ctx.lineTo(r * 0.45, -r * 0.53);
      ctx.lineTo(r * 0.22, -r * 0.38);
      ctx.fill();
      // Red cherry on top
      ctx.fillStyle = '#f03e5a';
      ctx.beginPath();
      ctx.arc(0, -r * 0.56, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-r * 0.05, -r * 0.6, r * 0.045, 0, Math.PI * 2);
      ctx.fill();

      drawKawaiiFace(ctx, r * 0.85, { yOff: r * 0.12, happy: true, catMouth: true });
    }

    // Top-left soft highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.22, r * 0.11, -0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCatBarista(ctx, x, y, skinId, mood, time, dangerRatio) {
    var skin = getSkin(skinId);
    var bob = Math.sin(time * 3.4) * 2.2;
    var shakeX = dangerRatio > 0.15 ? Math.sin(time * 34) * (2.5 * dangerRatio) : 0;

    ctx.save();
    ctx.translate(x + shakeX, y + bob);

    // Little apron / shoulders
    ctx.fillStyle = skin.apron;
    ctx.beginPath();
    ctx.roundRect(-22, 10, 44, 20, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(74, 46, 31, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ears
    ctx.fillStyle = skin.body;
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-21, -8);
    ctx.lineTo(-26, -32);
    ctx.lineTo(-6, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(21, -8);
    ctx.lineTo(26, -32);
    ctx.lineTo(6, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ears
    ctx.fillStyle = skin.ear;
    ctx.beginPath();
    ctx.moveTo(-18, -11);
    ctx.lineTo(-22, -26);
    ctx.lineTo(-10, -20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -11);
    ctx.lineTo(22, -26);
    ctx.lineTo(10, -20);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.ellipse(0, -4, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forehead patch
    ctx.fillStyle = skin.patch;
    ctx.beginPath();
    ctx.ellipse(9, -15, 11, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Cheeks
    ctx.fillStyle = skin.cheek;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(-14, 1, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(14, 1, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Eyes based on mood
    var eyeColor = skinId === 'tuxedo' ? '#fff7eb' : '#3a2117';
    ctx.strokeStyle = eyeColor;
    ctx.fillStyle = eyeColor;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';

    if (mood === 'happy') {
      ctx.beginPath();
      ctx.arc(-9, -4, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, -4, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (mood === 'nervous') {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-9, -5, 5.2, 0, Math.PI * 2);
      ctx.arc(9, -5, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a2117';
      ctx.beginPath();
      ctx.arc(-9, -5, 2.2, 0, Math.PI * 2);
      ctx.arc(9, -5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Sweat drop
      ctx.fillStyle = '#6cc8ff';
      ctx.beginPath();
      ctx.moveTo(22, -18);
      ctx.quadraticCurveTo(28, -9, 22, -5);
      ctx.quadraticCurveTo(16, -9, 22, -18);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-9, -5, 3.2, 0, Math.PI * 2);
      ctx.arc(9, -5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-10, -6.2, 1.2, 0, Math.PI * 2);
      ctx.arc(8, -6.2, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cat mouth
    ctx.strokeStyle = eyeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (mood === 'nervous') {
      ctx.arc(0, 4, 3.5, Math.PI * 1.15, Math.PI * 1.85);
    } else {
      ctx.arc(-3, 1.5, 3, 0.1, Math.PI - 0.1);
      ctx.arc(3, 1.5, 3, 0.1, Math.PI - 0.1);
    }
    ctx.stroke();

    // Little paws holding the drop position
    ctx.fillStyle = skin.body;
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-18, 22, 7, 5.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(18, 22, 7, 5.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawBackdrop(ctx, w, h, cup, themeId, time) {
    var th = getTheme(themeId);
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, th.bgTop);
    bg.addColorStop(1, th.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle cafe wallpaper stripes
    ctx.fillStyle = th.wallStripe;
    for (var sx = 0; sx < w; sx += 44) {
      ctx.fillRect(sx, 0, 20, h);
    }

    // Floating cozy ambient dots/sparkles
    ctx.fillStyle = th.dot;
    for (var i = 0; i < 8; i++) {
      var bx = ((i * 73 + 28) % (w - 40)) + 20;
      var by = ((i * 97 + time * 10) % (cup.bottom - 40)) + 20;
      ctx.globalAlpha = 0.28 + 0.15 * Math.sin(time * 2 + i);
      ctx.beginPath();
      ctx.arc(bx, by, 3 + (i % 3) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Wooden tea shop counter at bottom
    ctx.fillStyle = th.counter;
    ctx.fillRect(0, cup.bottom + 8, w, h - cup.bottom);
    ctx.fillStyle = th.counterTop;
    ctx.fillRect(0, cup.bottom + 4, w, 12);

    // Cup glass back fill
    ctx.save();
    ctx.fillStyle = th.cupTint;
    ctx.beginPath();
    ctx.roundRect(cup.left, cup.top, cup.right - cup.left, cup.bottom - cup.top, [8, 8, 34, 34]);
    ctx.fill();
    ctx.restore();
  }

  function drawCupOverlay(ctx, cup, themeId, dangerRatio, time) {
    var th = getTheme(themeId);

    // Danger overflow dashed line
    ctx.save();
    var pulse = dangerRatio > 0 ? 0.55 + 0.45 * Math.sin(time * 12) : 0.42;
    ctx.strokeStyle = dangerRatio > 0 ? 'rgba(232, 65, 92, ' + pulse + ')' : 'rgba(165, 118, 88, 0.35)';
    ctx.lineWidth = dangerRatio > 0 ? 3 : 2;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.moveTo(cup.left + 8, cup.dangerY);
    ctx.lineTo(cup.right - 8, cup.dangerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Danger countdown bar if active
    if (dangerRatio > 0.02) {
      var barW = (cup.right - cup.left) - 48;
      var bx = cup.left + 24;
      var by = cup.dangerY - 14;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, 8, 4);
      ctx.fill();
      ctx.fillStyle = dangerRatio > 0.65 ? '#e63956' : '#f59e42';
      ctx.beginPath();
      ctx.roundRect(bx, by, barW * Math.min(1, dangerRatio), 8, 4);
      ctx.fill();
    }

    // Glass rim & walls
    ctx.strokeStyle = th.cupRim;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cup.left, cup.top + 6);
    ctx.lineTo(cup.left, cup.bottom - 30);
    ctx.quadraticCurveTo(cup.left, cup.bottom, cup.left + 32, cup.bottom);
    ctx.lineTo(cup.right - 32, cup.bottom);
    ctx.quadraticCurveTo(cup.right, cup.bottom, cup.right, cup.bottom - 30);
    ctx.lineTo(cup.right, cup.top + 6);
    ctx.stroke();

    // Rim lip highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cup.left + 12, cup.top + 28);
    ctx.lineTo(cup.left + 12, cup.bottom - 52);
    ctx.stroke();

    ctx.restore();
  }

  global.BobaArt = {
    TIERS: TIERS,
    CAT_SKINS: CAT_SKINS,
    SHOP_THEMES: SHOP_THEMES,
    getSkin: getSkin,
    getTheme: getTheme,
    drawTierItem: drawTierItem,
    drawCatBarista: drawCatBarista,
    drawBackdrop: drawBackdrop,
    drawCupOverlay: drawCupOverlay,
  };
})(window);
