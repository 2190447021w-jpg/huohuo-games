/* Sushi Cat Connect: Conveyor Link - Canvas 2D Kawaii Sushi & Cat Chef Art */
(function (global) {
  'use strict';

  var SUSHI_TYPES = [
    { id: 0, key: 'salmon',  en: 'Salmon Nigiri',  zh: '三文鱼寿司', bg: '#fff0e6', border: '#f08b5c', swatch: '#ff7d4d' },
    { id: 1, key: 'tamago',  en: 'Tamago',         zh: '玉子烧',     bg: '#fff9df', border: '#e5b93c', swatch: '#ffd24d' },
    { id: 2, key: 'ebi',     en: 'Ebi Tempura',    zh: '天妇罗虾',   bg: '#ffecec', border: '#e96f73', swatch: '#ff6b6b' },
    { id: 3, key: 'onigiri', en: 'Onigiri',        zh: '海苔饭团',   bg: '#f4f6f9', border: '#7b8fa6', swatch: '#4a5568' },
    { id: 4, key: 'ikura',   en: 'Ikura Gunkan',   zh: '鲑鱼籽军舰', bg: '#ffefe8', border: '#d95738', swatch: '#e84c22' },
    { id: 5, key: 'tuna',    en: 'Tuna Roll',      zh: '金枪鱼卷',   bg: '#ffeaf0', border: '#d94d70', swatch: '#d6335c' },
    { id: 6, key: 'matcha',  en: 'Matcha Tea',     zh: '宇治抹茶',   bg: '#edf9e8', border: '#6ab05a', swatch: '#58a649' },
    { id: 7, key: 'soy',     en: 'Soy Bottle',     zh: '酱油瓶',     bg: '#f4eee8', border: '#9c6e4e', swatch: '#7a492a' },
    { id: 8, key: 'ramen',   en: 'Ramen Bowl',     zh: '豚骨拉面',   bg: '#fff3e2', border: '#d98a3c', swatch: '#e0892b' },
    { id: 9, key: 'gyoza',   en: 'Gyoza',          zh: '香煎饺子',   bg: '#fdf4df', border: '#cfa052', swatch: '#d9a441' },
    { id: 10, key: 'mochi',  en: 'Sakura Mochi',   zh: '樱花大福',   bg: '#ffedf5', border: '#e281aa', swatch: '#f28db8' },
    { id: 11, key: 'avocado',en: 'Avocado Maki',   zh: '牛油果卷',   bg: '#eefae4', border: '#7eb842', swatch: '#7bc13c' },
    { id: 12, key: 'octopus',en: 'Octopus Nigiri', zh: '章鱼寿司',   bg: '#f6ecff', border: '#a46bd9', swatch: '#9b59d6' },
    { id: 13, key: 'golden', en: 'Golden Cat',     zh: '招财猫寿司', bg: '#fff8d4', border: '#e0a91f', swatch: '#f7c12b' }
  ];

  var SKINS = [
    { id: 'calico', en: 'Miso Calico',   zh: '三花大将', price: 0,   fur: '#fff6e8', patch1: '#e88b47', patch2: '#4b3629', band: '#ffffff', bandAccent: '#d9483b', icon: '🐱' },
    { id: 'tabby',  en: 'Ginger Tabby',  zh: '橘猫主厨', price: 120, fur: '#f5b15c', patch1: '#d97828', patch2: '#b35718', band: '#d9483b', bandAccent: '#ffd452', icon: '🧡' },
    { id: 'tuxedo', en: 'Tuxedo Master', zh: '燕尾宗师', price: 220, fur: '#343947', patch1: '#ffffff', patch2: '#232733', band: '#2e7d62', bandAccent: '#f5d76e', icon: '🎩' },
    { id: 'sakura', en: 'Sakura Cream',  zh: '樱花奶猫', price: 350, fur: '#ffeaf1', patch1: '#f5a5c0', patch2: '#e2749a', band: '#ff7aa8', bandAccent: '#fff5f8', icon: '🌸' },
    { id: 'golden', en: 'Maneki Gold',   zh: '招财金猫', price: 500, fur: '#ffd966', patch1: '#f5b427', patch2: '#c97e12', band: '#c92a2a', bandAccent: '#ffe066', icon: '👑' }
  ];

  var THEMES = [
    {
      id: 'hinoki', en: 'Hinoki Counter', zh: '桧木吧台', price: 0, icon: '🪵',
      wallTop: '#fff3e2', wallBot: '#f5d9b6', counterTop: '#deb07e', counterEdge: '#b8814d',
      boardBg: '#f3d4ae', boardBorder: '#c28b57', slotBg: 'rgba(130, 80, 40, 0.11)',
      beltBg: '#5a4638', beltRail: '#8a6c56', lantern: '#f05a46', pathGlow: '#ff9b3d', pathCore: '#fff9cc'
    },
    {
      id: 'sakura', en: 'Sakura Izakaya', zh: '樱花居酒屋', price: 150, icon: '🌸',
      wallTop: '#fff0f5', wallBot: '#f7cedc', counterTop: '#e8b3c2', counterEdge: '#c58096',
      boardBg: '#f8d9e4', boardBorder: '#cc7c9a', slotBg: 'rgba(165, 68, 104, 0.10)',
      beltBg: '#634050', beltRail: '#99667c', lantern: '#ff6f9e', pathGlow: '#ff5d96', pathCore: '#fff5fa'
    },
    {
      id: 'midnight', en: 'Midnight Bar', zh: '深夜食堂', price: 260, icon: '🌙',
      wallTop: '#212a45', wallBot: '#151c30', counterTop: '#4e3c36', counterEdge: '#352723',
      boardBg: '#222c4a', boardBorder: '#506399', slotBg: 'rgba(255, 255, 255, 0.06)',
      beltBg: '#1b2238', beltRail: '#3f4f7d', lantern: '#ff8a4c', pathGlow: '#52d1ff', pathCore: '#e8fbff'
    },
    {
      id: 'matcha', en: 'Matcha Tea House', zh: '抹茶茶屋', price: 380, icon: '🍵',
      wallTop: '#eff8e6', wallBot: '#d3e8c1', counterTop: '#b7ce94', counterEdge: '#85a65e',
      boardBg: '#d8e9c6', boardBorder: '#7ea65c', slotBg: 'rgba(60, 100, 42, 0.10)',
      beltBg: '#46573b', beltRail: '#6f8760', lantern: '#e88b3a', pathGlow: '#61c952', pathCore: '#f2ffe8'
    },
    {
      id: 'festival', en: 'Lantern Matsuri', zh: '祭典灯笼', price: 520, icon: '🏮',
      wallTop: '#ffeedc', wallBot: '#f5be9b', counterTop: '#b94435', counterEdge: '#88281c',
      boardBg: '#f6cfad', boardBorder: '#bd4c36', slotBg: 'rgba(145, 38, 26, 0.10)',
      beltBg: '#4c2622', beltRail: '#80413a', lantern: '#e8382c', pathGlow: '#ffae2b', pathCore: '#fff9d6'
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

  function drawCuteEyes(ctx, cx, cy, spread, r, blush) {
    ctx.fillStyle = '#332018';
    ctx.beginPath();
    ctx.arc(cx - spread, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + spread, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - spread - r * 0.3, cy - r * 0.3, r * 0.35, 0, Math.PI * 2);
    ctx.arc(cx + spread - r * 0.3, cy - r * 0.3, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    if (blush) {
      ctx.fillStyle = 'rgba(255, 118, 136, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx - spread - r * 1.4, cy + r * 0.9, r * 1.1, r * 0.65, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + spread + r * 1.4, cy + r * 0.9, r * 1.1, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSushiIcon(ctx, typeId, cx, cy, s) {
    ctx.save();
    ctx.translate(cx, cy);
    var r = s * 0.42;

    switch (typeId) {
      case 0: // Salmon Nigiri
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#d9cbb8';
        ctx.lineWidth = Math.max(1.2, s * 0.03);
        roundRect(ctx, -r * 0.78, r * 0.02, r * 1.56, r * 0.68, r * 0.34);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff7b47';
        ctx.strokeStyle = '#c44b23';
        roundRect(ctx, -r * 0.92, -r * 0.56, r * 1.84, r * 0.76, r * 0.38);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,240,228,0.85)';
        ctx.lineWidth = Math.max(1.5, s * 0.045);
        ctx.lineCap = 'round';
        for (var i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(i * r * 0.45 - r * 0.14, -r * 0.42);
          ctx.lineTo(i * r * 0.45 + r * 0.16, r * 0.06);
          ctx.stroke();
        }
        drawCuteEyes(ctx, 0, r * 0.34, r * 0.24, r * 0.07, false);
        break;

      case 1: // Tamago
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#d8cbb8';
        ctx.lineWidth = Math.max(1.2, s * 0.03);
        roundRect(ctx, -r * 0.74, r * 0.08, r * 1.48, r * 0.62, r * 0.3);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffd54a';
        ctx.strokeStyle = '#c78c18';
        roundRect(ctx, -r * 0.86, -r * 0.56, r * 1.72, r * 0.76, r * 0.22);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2e3832';
        ctx.fillRect(-r * 0.24, -r * 0.58, r * 0.48, r * 1.30);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        roundRect(ctx, -r * 0.72, -r * 0.44, r * 0.38, r * 0.18, r * 0.08);
        ctx.fill();
        break;

      case 2: // Ebi Tempura
        ctx.fillStyle = '#ff8a5c';
        ctx.strokeStyle = '#c4422c';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        ctx.beginPath();
        ctx.arc(-r * 0.08, r * 0.02, r * 0.68, Math.PI * 0.78, Math.PI * 2.15, false);
        ctx.arc(-r * 0.08, r * 0.08, r * 0.28, Math.PI * 2.15, Math.PI * 0.78, true);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fff3e8';
        ctx.lineWidth = Math.max(1.4, s * 0.045);
        ctx.beginPath();
        ctx.moveTo(-r * 0.52, -r * 0.25); ctx.lineTo(-r * 0.28, -r * 0.06);
        ctx.moveTo(-r * 0.12, -r * 0.62); ctx.lineTo(-r * 0.08, -r * 0.26);
        ctx.moveTo(r * 0.36, -r * 0.44); ctx.lineTo(r * 0.18, -r * 0.15);
        ctx.stroke();
        ctx.fillStyle = '#e53935';
        ctx.beginPath();
        ctx.moveTo(r * 0.48, r * 0.05);
        ctx.lineTo(r * 0.96, -r * 0.15);
        ctx.lineTo(r * 0.92, r * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2d1c14';
        ctx.beginPath();
        ctx.arc(-r * 0.46, r * 0.32, r * 0.08, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 3: // Onigiri
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#9aa8b8';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.84);
        ctx.quadraticCurveTo(r * 0.96, -r * 0.12, r * 0.84, r * 0.66);
        ctx.quadraticCurveTo(0, r * 0.84, -r * 0.84, r * 0.66);
        ctx.quadraticCurveTo(-r * 0.96, -r * 0.12, 0, -r * 0.84);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#283630';
        roundRect(ctx, -r * 0.40, r * 0.16, r * 0.80, r * 0.58, r * 0.10);
        ctx.fill();
        drawCuteEyes(ctx, 0, -r * 0.14, r * 0.24, r * 0.08, true);
        break;

      case 4: // Ikura Gunkan
        ctx.fillStyle = '#28352e';
        ctx.strokeStyle = '#18211c';
        ctx.lineWidth = Math.max(1.3, s * 0.03);
        roundRect(ctx, -r * 0.78, -r * 0.14, r * 1.56, r * 0.90, r * 0.24);
        ctx.fill(); ctx.stroke();
        var pearls = [
          [-0.46, -0.22], [-0.15, -0.34], [0.18, -0.32], [0.46, -0.20],
          [-0.34, -0.50], [0.02, -0.56], [0.34, -0.48], [0, -0.14], [-0.30, -0.08], [0.30, -0.08]
        ];
        for (var p = 0; p < pearls.length; p++) {
          var px = pearls[p][0] * r, py = pearls[p][1] * r;
          ctx.fillStyle = '#ff5722';
          ctx.beginPath();
          ctx.arc(px, py, r * 0.20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffab73';
          ctx.beginPath();
          ctx.arc(px - r * 0.06, py - r * 0.06, r * 0.06, 0, Math.PI * 2);
          ctx.fill();
        }
        break;

      case 5: // Tuna Roll
        ctx.fillStyle = '#26332c';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e03558';
        roundRect(ctx, -r * 0.34, -r * 0.34, r * 0.68, r * 0.68, r * 0.16);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(-r * 0.12, -r * 0.12, r * 0.11, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 6: // Matcha Tea Cup
        ctx.strokeStyle = 'rgba(130, 175, 110, 0.7)';
        ctx.lineWidth = Math.max(1.5, s * 0.035);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.22, -r * 0.56);
        ctx.quadraticCurveTo(-r * 0.34, -r * 0.76, -r * 0.18, -r * 0.90);
        ctx.moveTo(r * 0.20, -r * 0.56);
        ctx.quadraticCurveTo(r * 0.08, -r * 0.76, r * 0.24, -r * 0.90);
        ctx.stroke();
        ctx.fillStyle = '#f2eadc';
        ctx.strokeStyle = '#9e8f75';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        roundRect(ctx, -r * 0.66, -r * 0.36, r * 1.32, r * 1.12, r * 0.28);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5da84e';
        ctx.fillRect(-r * 0.64, r * 0.04, r * 1.28, r * 0.32);
        ctx.fillStyle = '#79c95b';
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.34, r * 0.62, r * 0.19, 0, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 7: // Soy Bottle
        ctx.fillStyle = '#5a2e1a';
        ctx.strokeStyle = '#3b1c0e';
        ctx.lineWidth = Math.max(1.3, s * 0.03);
        ctx.beginPath();
        ctx.moveTo(-r * 0.30, -r * 0.36);
        ctx.lineTo(r * 0.30, -r * 0.36);
        ctx.lineTo(r * 0.62, r * 0.66);
        ctx.quadraticCurveTo(0, r * 0.84, -r * 0.62, r * 0.66);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff3d6';
        roundRect(ctx, -r * 0.36, r * 0.02, r * 0.72, r * 0.44, r * 0.08);
        ctx.fill();
        ctx.fillStyle = '#e03a32';
        roundRect(ctx, -r * 0.38, -r * 0.72, r * 0.76, r * 0.38, r * 0.12);
        ctx.fill();
        ctx.fillStyle = '#c4271f';
        ctx.beginPath();
        ctx.moveTo(r * 0.34, -r * 0.62);
        ctx.lineTo(r * 0.62, -r * 0.78);
        ctx.lineTo(r * 0.34, -r * 0.44);
        ctx.closePath();
        ctx.fill();
        break;

      case 8: // Ramen Bowl
        ctx.fillStyle = '#d94d34';
        ctx.strokeStyle = '#8f2918';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        ctx.beginPath();
        ctx.arc(0, -r * 0.02, r * 0.82, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f5b84c';
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.04, r * 0.80, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r * 0.28, -r * 0.16, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ff6b8b';
        ctx.lineWidth = Math.max(1.3, s * 0.035);
        ctx.beginPath();
        ctx.arc(r * 0.28, -r * 0.16, r * 0.12, 0, Math.PI * 1.7);
        ctx.stroke();
        ctx.strokeStyle = '#704426';
        ctx.lineWidth = Math.max(2, s * 0.045);
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.62); ctx.lineTo(r * 0.45, -r * 0.38);
        ctx.moveTo(-r * 0.70, -r * 0.80); ctx.lineTo(r * 0.55, -r * 0.52);
        ctx.stroke();
        break;

      case 9: // Gyoza
        ctx.fillStyle = '#f8df9c';
        ctx.strokeStyle = '#b88332';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        ctx.beginPath();
        ctx.arc(0, r * 0.22, r * 0.86, Math.PI, Math.PI * 2, false);
        ctx.quadraticCurveTo(0, r * 0.56, -r * 0.86, r * 0.22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d98f2b';
        ctx.beginPath();
        ctx.ellipse(0, r * 0.18, r * 0.54, r * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b88332';
        ctx.lineWidth = Math.max(1.2, s * 0.03);
        for (var g = -2; g <= 2; g++) {
          ctx.beginPath();
          ctx.moveTo(g * r * 0.25, -r * 0.58 + Math.abs(g) * r * 0.10);
          ctx.lineTo(g * r * 0.18, -r * 0.32 + Math.abs(g) * r * 0.06);
          ctx.stroke();
        }
        break;

      case 10: // Sakura Mochi
        ctx.fillStyle = '#53a653';
        ctx.strokeStyle = '#2f6e33';
        ctx.lineWidth = Math.max(1.3, s * 0.03);
        ctx.beginPath();
        ctx.ellipse(0, r * 0.22, r * 0.88, r * 0.44, -0.15, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffb3cf';
        ctx.strokeStyle = '#d66d95';
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.06, r * 0.68, r * 0.54, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff5f9';
        for (var k = 0; k < 5; k++) {
          var ang = (k / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * r * 0.16, -r * 0.42 + Math.sin(ang) * r * 0.12, r * 0.11, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCuteEyes(ctx, 0, r * 0.04, r * 0.22, r * 0.07, true);
        break;

      case 11: // Avocado Maki
        ctx.fillStyle = '#fffef8';
        ctx.strokeStyle = '#c8c0ad';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        roundRect(ctx, -r * 0.82, -r * 0.72, r * 1.64, r * 1.44, r * 0.42);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7ec845';
        ctx.strokeStyle = '#4c8f22';
        roundRect(ctx, -r * 0.54, -r * 0.46, r * 1.08, r * 0.92, r * 0.28);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d4f28a';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 12: // Octopus Nigiri
        ctx.fillStyle = '#a864db';
        ctx.strokeStyle = '#6d359c';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        ctx.beginPath();
        ctx.arc(0, -r * 0.14, r * 0.62, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        for (var t = -1.5; t <= 1.5; t += 1) {
          ctx.beginPath();
          ctx.arc(t * r * 0.34, r * 0.50, r * 0.20, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        drawCuteEyes(ctx, 0, -r * 0.12, r * 0.24, r * 0.08, true);
        ctx.strokeStyle = '#332018';
        ctx.lineWidth = Math.max(1.2, s * 0.03);
        ctx.beginPath();
        ctx.arc(0, r * 0.08, r * 0.08, 0, Math.PI * 2);
        ctx.stroke();
        break;

      case 13: // Golden Cat Sushi
        ctx.fillStyle = '#ffd54a';
        ctx.strokeStyle = '#bd8310';
        ctx.lineWidth = Math.max(1.4, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(-r * 0.60, -r * 0.26); ctx.lineTo(-r * 0.72, -r * 0.82); ctx.lineTo(-r * 0.18, -r * 0.58);
        ctx.moveTo(r * 0.60, -r * 0.26);  ctx.lineTo(r * 0.72, -r * 0.82);  ctx.lineTo(r * 0.18, -r * 0.58);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0.04 * r, r * 0.74, r * 0.64, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#d93829';
        ctx.lineWidth = Math.max(2.2, s * 0.06);
        ctx.beginPath();
        ctx.moveTo(-r * 0.42, r * 0.62); ctx.lineTo(r * 0.42, r * 0.62);
        ctx.stroke();
        ctx.fillStyle = '#fff199';
        ctx.beginPath();
        ctx.arc(0, r * 0.68, r * 0.16, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEyes(ctx, 0, -r * 0.04, r * 0.25, r * 0.08, true);
        break;
    }

    ctx.restore();
  }

  function drawTile(ctx, typeId, x, y, w, h, opts) {
    opts = opts || {};
    var info = SUSHI_TYPES[typeId % SUSHI_TYPES.length];
    var scale = opts.scale == null ? 1 : opts.scale;
    var cx = x + w / 2;
    var cy = y + h / 2;

    ctx.save();
    ctx.translate(cx, cy);
    if (opts.shake) ctx.translate(opts.shake, 0);
    ctx.scale(scale, scale);

    var tw = w - 4;
    var th = h - 4;
    var rad = Math.min(12, Math.min(tw, th) * 0.24);

    ctx.fillStyle = opts.selected ? 'rgba(224, 90, 63, 0.34)' : 'rgba(60, 32, 14, 0.18)';
    roundRect(ctx, -tw / 2, -th / 2 + 3, tw, th, rad);
    ctx.fill();

    ctx.fillStyle = info.bg;
    ctx.strokeStyle = opts.selected ? '#ff5733' : (opts.hinted ? '#f5b427' : info.border);
    ctx.lineWidth = opts.selected ? 3 : (opts.hinted ? 2.8 : 1.7);
    roundRect(ctx, -tw / 2, -th / 2, tw, th, rad);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    roundRect(ctx, -tw / 2 + 3, -th / 2 + 2, tw - 6, th * 0.34, rad * 0.7);
    ctx.fill();

    if (opts.selected || opts.hinted) {
      ctx.strokeStyle = opts.selected ? 'rgba(255, 90, 54, 0.65)' : 'rgba(255, 198, 48, 0.85)';
      ctx.lineWidth = 3;
      roundRect(ctx, -tw / 2 - 2, -th / 2 - 2, tw + 4, th + 4, rad + 2);
      ctx.stroke();
    }

    drawSushiIcon(ctx, typeId, 0, 1, Math.min(tw, th) * 0.92);
    ctx.restore();
  }

  function drawChefHeader(ctx, width, headerH, timeSec, skin, theme, mood, combo) {
    ctx.save();
    var grad = ctx.createLinearGradient(0, 0, 0, headerH);
    grad.addColorStop(0, theme.wallTop);
    grad.addColorStop(1, theme.wallBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, headerH);

    var lanternXs = [width * 0.14, width * 0.86];
    for (var i = 0; i < lanternXs.length; i++) {
      var lx = lanternXs[i];
      var sway = Math.sin(timeSec * 2 + i * 1.4) * 3;
      ctx.strokeStyle = '#6c4932';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx + sway, 14);
      ctx.stroke();

      ctx.fillStyle = theme.lantern;
      ctx.beginPath();
      ctx.ellipse(lx + sway, 26, 13, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,244,196,0.45)';
      ctx.beginPath();
      ctx.ellipse(lx + sway - 3, 24, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3c2416';
      ctx.fillRect(lx + sway - 7, 10, 14, 4);
      ctx.fillRect(lx + sway - 6, 39, 12, 4);
    }

    var beltY = headerH - 36;
    ctx.fillStyle = theme.beltBg;
    ctx.fillRect(0, beltY, width, 16);
    ctx.fillStyle = theme.beltRail;
    ctx.fillRect(0, beltY, width, 3);
    ctx.fillRect(0, beltY + 13, width, 3);

    var spacing = 92;
    var offset = (timeSec * 36) % spacing;
    for (var px = -spacing + offset; px < width + spacing; px += spacing) {
      var idx = Math.abs(Math.floor((px - offset) / spacing)) % 6;
      if (Math.abs(px - width / 2) < 58) continue;
      ctx.fillStyle = '#fff9f0';
      ctx.strokeStyle = '#d98a5f';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(px, beltY + 3, 15, 5, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      drawSushiIcon(ctx, idx, px, beltY - 4, 20);
    }

    var cx = width / 2;
    var bounce = mood === 'cheer' ? -Math.abs(Math.sin(timeSec * 12)) * 9 : Math.sin(timeSec * 3) * 2.2;
    var cy = headerH - 42 + bounce;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#4a3121';
    ctx.lineWidth = 2;
    roundRect(ctx, cx - 28, cy + 12, 56, 26, 12);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = skin.bandAccent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 13); ctx.lineTo(cx, cy + 28); ctx.lineTo(cx + 12, cy + 13);
    ctx.stroke();

    ctx.fillStyle = skin.fur;
    ctx.strokeStyle = '#4a3121';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy - 8); ctx.lineTo(cx - 30, cy - 31); ctx.lineTo(cx - 8, cy - 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 24, cy - 8); ctx.lineTo(cx + 30, cy - 31); ctx.lineTo(cx + 8, cy - 22);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#f5a5b8';
    ctx.beginPath();
    ctx.moveTo(cx - 21, cy - 11); ctx.lineTo(cx - 25, cy - 24); ctx.lineTo(cx - 12, cy - 19);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 21, cy - 11); ctx.lineTo(cx + 25, cy - 24); ctx.lineTo(cx + 12, cy - 19);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = skin.fur;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 29, 23, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = skin.patch1;
    ctx.beginPath();
    ctx.ellipse(cx - 13, cy - 12, 9, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = skin.band;
    ctx.strokeStyle = '#4a3121';
    ctx.lineWidth = 1.6;
    roundRect(ctx, cx - 28, cy - 18, 56, 9, 4);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin.bandAccent;
    ctx.beginPath();
    ctx.arc(cx, cy - 13.5, 3.6, 0, Math.PI * 2);
    ctx.fill();

    if (mood === 'cheer' || combo >= 3) {
      ctx.strokeStyle = '#332018';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 10, cy + 1, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 10, cy + 1, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (mood === 'oops') {
      ctx.strokeStyle = '#332018';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 2); ctx.lineTo(cx - 7, cy + 1); ctx.lineTo(cx - 13, cy + 4);
      ctx.moveTo(cx + 13, cy - 2); ctx.lineTo(cx + 7, cy + 1); ctx.lineTo(cx + 13, cy + 4);
      ctx.stroke();
    } else {
      drawCuteEyes(ctx, cx, cy, 10, 3.4, true);
    }

    ctx.strokeStyle = '#4a3121';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 3); ctx.lineTo(cx - 35, cy + 1);
    ctx.moveTo(cx - 26, cy + 7); ctx.lineTo(cx - 34, cy + 9);
    ctx.moveTo(cx + 26, cy + 3); ctx.lineTo(cx + 35, cy + 1);
    ctx.moveTo(cx + 26, cy + 7); ctx.lineTo(cx + 34, cy + 9);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx - 3, cy + 6, 3, 0, Math.PI);
    ctx.arc(cx + 3, cy + 6, 3, 0, Math.PI);
    ctx.stroke();

    if (mood === 'cheer') {
      ctx.fillStyle = skin.fur;
      ctx.strokeStyle = '#4a3121';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx - 34, cy + 8, 7, 0, Math.PI * 2);
      ctx.arc(cx + 34, cy + 8, 7, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    ctx.fillStyle = theme.counterTop;
    ctx.fillRect(0, headerH - 18, width, 13);
    ctx.fillStyle = theme.counterEdge;
    ctx.fillRect(0, headerH - 5, width, 5);

    if (combo >= 2) {
      ctx.save();
      var pulse = 1 + Math.sin(timeSec * 10) * 0.06;
      ctx.translate(cx + Math.min(94, width * 0.24), headerH - 44);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ff6b42';
      roundRect(ctx, -46, -13, 92, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#fff9e8';
      ctx.font = '900 13px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('COMBO ×' + combo, 0, 1);
      ctx.restore();
    }

    ctx.restore();
  }

  global.SushiArt = {
    SUSHI_TYPES: SUSHI_TYPES,
    SKINS: SKINS,
    THEMES: THEMES,
    roundRect: roundRect,
    drawSushiIcon: drawSushiIcon,
    drawTile: drawTile,
    drawChefHeader: drawChefHeader
  };
})(window);
