/* Mochi Cat Sort - Crisp Procedural Canvas 2D Art (Desserts, Cat Chef, Cozy Bakery & Juice) */
(function (global) {
  'use strict';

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

  function drawCuteFace(ctx, x, y, s, happy) {
    ctx.save();
    ctx.fillStyle = '#4c2c1d';
    // Eyes
    if (happy) {
      ctx.strokeStyle = '#4c2c1d';
      ctx.lineWidth = Math.max(1.5, s * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x - s * 0.16, y, s * 0.07, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + s * 0.16, y, s * 0.07, Math.PI, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x - s * 0.16, y, s * 0.055, 0, Math.PI * 2);
      ctx.arc(x + s * 0.16, y, s * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x - s * 0.175, y - s * 0.02, s * 0.02, 0, Math.PI * 2);
      ctx.arc(x + s * 0.145, y - s * 0.02, s * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 110, 140, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x - s * 0.25, y + s * 0.06, s * 0.07, s * 0.04, 0, 0, Math.PI * 2);
    ctx.ellipse(x + s * 0.25, y + s * 0.06, s * 0.07, s * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();
    // Little smile
    ctx.strokeStyle = '#4c2c1d';
    ctx.lineWidth = Math.max(1.4, s * 0.048);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + s * 0.03, s * 0.065, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawDessert(ctx, type, cx, cy, size, opts) {
    opts = opts || {};
    var s = size;
    ctx.save();
    ctx.translate(cx, cy);
    if (opts.scale && opts.scale !== 1) ctx.scale(opts.scale, opts.scale);
    if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

    // Ground shadow
    if (!opts.noShadow) {
      ctx.fillStyle = 'rgba(80, 42, 18, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.36, s * 0.38, s * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (opts.hidden) {
      // Mystery silver/cream pastry cloche dome with '?'
      ctx.fillStyle = '#e5d4c2';
      ctx.strokeStyle = '#9c785c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, s * 0.14, s * 0.38, Math.PI, 0);
      ctx.lineTo(s * 0.38, s * 0.3);
      ctx.lineTo(-s * 0.38, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Knob
      ctx.fillStyle = '#f5be4f';
      ctx.beginPath();
      ctx.arc(0, -s * 0.27, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rim
      ctx.fillStyle = '#c89b72';
      roundRect(ctx, -s * 0.43, s * 0.25, s * 0.86, s * 0.1, s * 0.05);
      ctx.fill();
      ctx.fillStyle = '#6f482c';
      ctx.font = '900 ' + Math.round(s * 0.36) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, s * 0.06);
      ctx.restore();
      return;
    }

    switch (type) {
      case 'strawberry_mochi': {
        // Plump pink mochi body
        var g1 = ctx.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.45);
        g1.addColorStop(0, '#ffd4de');
        g1.addColorStop(1, '#ff88a2');
        ctx.fillStyle = g1;
        ctx.strokeStyle = '#c74d68';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, s * 0.08, s * 0.4, s * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little strawberry on top
        ctx.fillStyle = '#eb445a';
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.37);
        ctx.quadraticCurveTo(s * 0.18, -s * 0.26, s * 0.12, -s * 0.14);
        ctx.quadraticCurveTo(0, -s * 0.09, -s * 0.12, -s * 0.14);
        ctx.quadraticCurveTo(-s * 0.18, -s * 0.26, 0, -s * 0.37);
        ctx.fill();
        // Green leaves
        ctx.fillStyle = '#5bb86b';
        ctx.beginPath();
        ctx.ellipse(-s * 0.08, -s * 0.16, s * 0.08, s * 0.035, -0.3, 0, Math.PI * 2);
        ctx.ellipse(s * 0.08, -s * 0.16, s * 0.08, s * 0.035, 0.3, 0, Math.PI * 2);
        ctx.fill();
        // Gloss
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.18, -s * 0.03, s * 0.09, s * 0.045, -0.4, 0, Math.PI * 2);
        ctx.fill();
        drawCuteFace(ctx, 0, s * 0.1, s * 0.85, false);
        break;
      }
      case 'matcha_roll': {
        // Outer matcha cake circle
        ctx.fillStyle = '#5eb674';
        ctx.strokeStyle = '#337546';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, s * 0.03, s * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cream filling
        ctx.fillStyle = '#fff9ec';
        ctx.beginPath();
        ctx.arc(0, s * 0.03, s * 0.26, 0, Math.PI * 2);
        ctx.fill();
        // Spiral
        ctx.strokeStyle = '#5eb674';
        ctx.lineWidth = Math.max(2.5, s * 0.065);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (var a = 0; a < 9.5; a += 0.25) {
          var rr = a * s * 0.025;
          var px = Math.cos(a) * rr;
          var py = s * 0.03 + Math.sin(a) * rr;
          if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        // Tiny mint leaf on top
        ctx.fillStyle = '#7ad489';
        ctx.beginPath();
        ctx.ellipse(s * 0.1, -s * 0.35, s * 0.11, s * 0.055, -0.4, 0, Math.PI * 2);
        ctx.fill();
        drawCuteFace(ctx, 0, s * 0.06, s * 0.7, true);
        break;
      }
      case 'yuzu_pudding': {
        // Custard trapezoid dome
        ctx.fillStyle = '#ffe073';
        ctx.strokeStyle = '#c4831f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.26, -s * 0.2);
        ctx.lineTo(s * 0.26, -s * 0.2);
        ctx.lineTo(s * 0.38, s * 0.32);
        ctx.quadraticCurveTo(0, s * 0.39, -s * 0.38, s * 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Caramel glaze cap
        ctx.fillStyle = '#b95f1e';
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.2, s * 0.27, s * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        // Drips
        ctx.beginPath();
        ctx.arc(-s * 0.14, -s * 0.12, s * 0.06, 0, Math.PI * 2);
        ctx.arc(s * 0.05, -s * 0.09, s * 0.055, 0, Math.PI * 2);
        ctx.arc(s * 0.18, -s * 0.13, s * 0.05, 0, Math.PI * 2);
        ctx.fill();
        // Gloss
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.11, -s * 0.22, s * 0.08, s * 0.03, -0.2, 0, Math.PI * 2);
        ctx.fill();
        drawCuteFace(ctx, 0, s * 0.11, s * 0.8, false);
        break;
      }
      case 'taiyaki': {
        // Golden fish waffle
        ctx.fillStyle = '#ebb065';
        ctx.strokeStyle = '#9e5d21';
        ctx.lineWidth = 2;
        // Tail
        ctx.beginPath();
        ctx.moveTo(s * 0.22, s * 0.05);
        ctx.lineTo(s * 0.43, -s * 0.16);
        ctx.quadraticCurveTo(s * 0.36, s * 0.05, s * 0.43, s * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Body
        ctx.beginPath();
        ctx.ellipse(-s * 0.05, s * 0.05, s * 0.35, s * 0.27, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Waffle scales
        ctx.strokeStyle = 'rgba(158, 93, 33, 0.45)';
        ctx.lineWidth = 1.6;
        for (var sc = -1; sc <= 1; sc++) {
          ctx.beginPath();
          ctx.arc(s * 0.08 + sc * s * 0.08, s * 0.05, s * 0.07, -Math.PI * 0.5, Math.PI * 0.5);
          ctx.stroke();
        }
        // Cute eye & cheek
        ctx.fillStyle = '#4c2c1d';
        ctx.beginPath();
        ctx.arc(-s * 0.22, 0, s * 0.048, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 110, 140, 0.45)';
        ctx.beginPath();
        ctx.arc(-s * 0.18, s * 0.09, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'berry_tart': {
        // Crust cup
        ctx.fillStyle = '#e2a96a';
        ctx.strokeStyle = '#9b632c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.38, s * 0.05);
        ctx.lineTo(s * 0.38, s * 0.05);
        ctx.lineTo(s * 0.3, s * 0.33);
        ctx.lineTo(-s * 0.3, s * 0.33);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cream cloud
        ctx.fillStyle = '#fff9f2';
        ctx.beginPath();
        ctx.arc(-s * 0.16, 0, s * 0.15, 0, Math.PI * 2);
        ctx.arc(0, -s * 0.06, s * 0.18, 0, Math.PI * 2);
        ctx.arc(s * 0.16, 0, s * 0.15, 0, Math.PI * 2);
        ctx.fill();
        // Blueberries
        var berries = [[-0.17, -0.14], [0, -0.22], [0.17, -0.14]];
        for (var b = 0; b < berries.length; b++) {
          ctx.fillStyle = '#5373d6';
          ctx.strokeStyle = '#2d4491';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(berries[b][0] * s, berries[b][1] * s, s * 0.11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath();
          ctx.arc(berries[b][0] * s - s * 0.03, berries[b][1] * s - s * 0.03, s * 0.03, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCuteFace(ctx, 0, s * 0.18, s * 0.65, false);
        break;
      }
      case 'sakura_dango': {
        // Wooden skewer
        ctx.strokeStyle = '#b98650';
        ctx.lineWidth = Math.max(2.5, s * 0.065);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-s * 0.34, s * 0.34);
        ctx.lineTo(s * 0.32, -s * 0.32);
        ctx.stroke();
        // 3 balls: green, white, pink
        var balls = [
          { x: -0.17, y: 0.17, c: '#86cc8b', s: '#4c9152' },
          { x: 0.0,   y: 0.0,  c: '#fffaf2', s: '#cbb49c' },
          { x: 0.17,  y: -0.17, c: '#ffa1bc', s: '#cf5a7c' }
        ];
        for (var k = 0; k < balls.length; k++) {
          ctx.fillStyle = balls[k].c;
          ctx.strokeStyle = balls[k].s;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(balls[k].x * s, balls[k].y * s, s * 0.175, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath();
          ctx.arc(balls[k].x * s - s * 0.05, balls[k].y * s - s * 0.05, s * 0.04, 0, Math.PI * 2);
          ctx.fill();
        }
        drawCuteFace(ctx, 0.17 * s, -0.17 * s, s * 0.45, true);
        break;
      }
      case 'honey_pancake': {
        // Two fluffy pancake layers
        ctx.fillStyle = '#f2c179';
        ctx.strokeStyle = '#b6752d';
        ctx.lineWidth = 2;
        roundRect(ctx, -s * 0.38, s * 0.06, s * 0.76, s * 0.25, s * 0.12);
        ctx.fill(); ctx.stroke();
        roundRect(ctx, -s * 0.35, -s * 0.14, s * 0.7, s * 0.25, s * 0.12);
        ctx.fill(); ctx.stroke();
        // Honey drizzle
        ctx.fillStyle = '#f4a324';
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.13, s * 0.25, s * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        // Butter pat
        ctx.fillStyle = '#fff3a6';
        ctx.strokeStyle = '#d1a736';
        ctx.lineWidth = 1.6;
        roundRect(ctx, -s * 0.11, -s * 0.26, s * 0.22, s * 0.14, s * 0.04);
        ctx.fill(); ctx.stroke();
        drawCuteFace(ctx, 0, s * 0.16, s * 0.72, false);
        break;
      }
      case 'choco_donut': {
        // Donut ring
        ctx.fillStyle = '#e8b67b';
        ctx.strokeStyle = '#99622f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, s * 0.03, s * 0.38, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Chocolate glaze
        ctx.fillStyle = '#7b4933';
        ctx.beginPath();
        ctx.arc(0, s * 0.01, s * 0.35, 0, Math.PI * 2);
        ctx.fill();
        // Center hole
        ctx.fillStyle = '#f5d8b8';
        ctx.strokeStyle = '#5c3322';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, s * 0.03, s * 0.13, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Sprinkles
        var spr = [[-0.2, -0.14, '#ff8aa8'], [0.16, -0.18, '#ffd966'], [0.22, 0.08, '#7ad696'], [-0.22, 0.12, '#87c5ff'], [0, -0.22, '#fff']];
        for (var sp = 0; sp < spr.length; sp++) {
          ctx.fillStyle = spr[sp][2];
          roundRect(ctx, spr[sp][0] * s - 3, spr[sp][1] * s - 2, 6, 3.5, 2);
          ctx.fill();
        }
        break;
      }
      case 'melon_pan': {
        ctx.fillStyle = '#f7d683';
        ctx.strokeStyle = '#b98632';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, s * 0.05, s * 0.37, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Criss-cross pattern
        ctx.strokeStyle = 'rgba(185, 134, 50, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, s * 0.05, s * 0.34, 0, Math.PI * 2);
        ctx.clip();
        for (var m = -3; m <= 3; m++) {
          ctx.beginPath();
          ctx.moveTo(m * s * 0.16 - s * 0.3, -s * 0.35);
          ctx.lineTo(m * s * 0.16 + s * 0.3, s * 0.45);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(m * s * 0.16 + s * 0.3, -s * 0.35);
          ctx.lineTo(m * s * 0.16 - s * 0.3, s * 0.45);
          ctx.stroke();
        }
        ctx.restore();
        drawCuteFace(ctx, 0, s * 0.09, s * 0.78, true);
        break;
      }
      case 'taro_cupcake': {
        // Wrapper cup
        ctx.fillStyle = '#ffd1dc';
        ctx.strokeStyle = '#c46b82';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.28, s * 0.05);
        ctx.lineTo(s * 0.28, s * 0.05);
        ctx.lineTo(s * 0.21, s * 0.35);
        ctx.lineTo(-s * 0.21, s * 0.35);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Lavender frosting swirl
        ctx.fillStyle = '#c29ef0';
        ctx.strokeStyle = '#7c53b5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.34, s * 0.16, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.13, s * 0.24, s * 0.13, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -s * 0.25, s * 0.11, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Star
        ctx.fillStyle = '#ffe169';
        ctx.beginPath();
        ctx.arc(s * 0.09, -s * 0.26, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
        drawCuteFace(ctx, 0, s * 0.2, s * 0.62, false);
        break;
      }
    }
    ctx.restore();
  }

  function drawCatChef(ctx, cx, cy, scale, skin, moodTimer, time) {
    skin = skin || global.MochiLevels.CAT_SKINS[0];
    var bounce = moodTimer > 0 ? Math.abs(Math.sin(time * 14)) * 9 : Math.sin(time * 3.2) * 2.5;
    ctx.save();
    ctx.translate(cx, cy - bounce);
    ctx.scale(scale, scale);

    // Body + apron
    ctx.fillStyle = skin.body;
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -28, 6, 56, 36, 18);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = skin.apron;
    roundRect(ctx, -18, 16, 36, 26, 10);
    ctx.fill(); ctx.stroke();

    // Ears
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.moveTo(-26, -12); ctx.lineTo(-30, -34); ctx.lineTo(-8, -24); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(26, -12); ctx.lineTo(30, -34); ctx.lineTo(8, -24); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = skin.ear;
    ctx.beginPath();
    ctx.moveTo(-23, -15); ctx.lineTo(-26, -28); ctx.lineTo(-13, -22); ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(23, -15); ctx.lineTo(26, -28); ctx.lineTo(13, -22); ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.ellipse(0, -8, 30, 23, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Forehead patch
    ctx.fillStyle = skin.patch;
    ctx.beginPath();
    ctx.ellipse(12, -19, 10, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Chef hat or royal crown
    if (skin.crown) {
      ctx.fillStyle = '#ffd24c';
      ctx.strokeStyle = '#a86e0c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -28); ctx.lineTo(-16, -44); ctx.lineTo(-6, -36);
      ctx.lineTo(0, -47); ctx.lineTo(6, -36); ctx.lineTo(16, -44); ctx.lineTo(14, -28);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7a5a44';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-9, -36, 9, 0, Math.PI * 2);
      ctx.arc(0, -40, 11, 0, Math.PI * 2);
      ctx.arc(9, -36, 9, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      roundRect(ctx, -14, -33, 28, 8, 3);
      ctx.fill(); ctx.stroke();
    }

    // Face
    drawCuteFace(ctx, 0, -6, 46, moodTimer > 0);

    // Paws (wave when cheering!)
    var pawLift = moodTimer > 0 ? -12 : 0;
    ctx.fillStyle = skin.body;
    ctx.strokeStyle = '#5c3b28';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-26, 20 + pawLift, 8, 6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(26, 20 + pawLift, 8, 6, 0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function drawBakeryHeader(ctx, width, headerH, state, time) {
    // Cozy pastel striped bakery awning
    var stripeW = 28;
    var awningH = 18;
    for (var x = 0; x < width + stripeW; x += stripeW) {
      var idx = Math.floor(x / stripeW);
      ctx.fillStyle = idx % 2 === 0 ? '#ff8fa3' : '#fff7ec';
      ctx.beginPath();
      ctx.rect(x, 0, stripeW, awningH - 4);
      ctx.arc(x + stripeW / 2, awningH - 4, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }

    var decor = state.unlockedDecor || [];
    // Decor: Sakura Window
    if (decor.indexOf('sakura') !== -1) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 224, 234, 0.72)';
      ctx.strokeStyle = '#e5a4b8';
      ctx.lineWidth = 2;
      roundRect(ctx, 14, 26, 68, headerH - 36, 12);
      ctx.fill(); ctx.stroke();
      for (var p = 0; p < 5; p++) {
        var px = 22 + ((p * 17 + time * 10) % 52);
        var py = 32 + ((p * 13 + time * 16) % Math.max(20, headerH - 48));
        ctx.fillStyle = '#ff9eb8';
        ctx.beginPath();
        ctx.ellipse(px, py, 4, 2.5, time + p, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Decor: Coffee Bar (right side)
    if (decor.indexOf('coffee') !== -1) {
      ctx.save();
      var rx = width - 74;
      ctx.fillStyle = '#d99652';
      ctx.strokeStyle = '#784820';
      ctx.lineWidth = 2;
      roundRect(ctx, rx, headerH - 46, 48, 34, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff5e6';
      roundRect(ctx, rx + 12, headerH - 26, 18, 12, 4);
      ctx.fill();
      // Steam
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      for (var st = 0; st < 2; st++) {
        ctx.beginPath();
        ctx.moveTo(rx + 18 + st * 8, headerH - 30);
        ctx.quadraticCurveTo(rx + 15 + st * 8 + Math.sin(time * 4 + st) * 3, headerH - 38, rx + 20 + st * 8, headerH - 44);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Decor: Pastry Showcase
    if (decor.indexOf('display') !== -1) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.strokeStyle = '#e0a972';
      ctx.lineWidth = 2;
      roundRect(ctx, width - 134, headerH - 36, 50, 24, 6);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff8ea3';
      ctx.beginPath(); ctx.arc(width - 118, headerH - 22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6ec086';
      ctx.beginPath(); ctx.arc(width - 100, headerH - 22, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Decor: Fairy Lights
    if (decor.indexOf('lights') !== -1) {
      ctx.save();
      ctx.strokeStyle = '#b9834e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, 22);
      ctx.quadraticCurveTo(width / 2, 34, width - 8, 22);
      ctx.stroke();
      for (var l = 1; l <= 7; l++) {
        var frac = l / 8;
        var lx = 8 + (width - 16) * frac;
        var ly = 22 + Math.sin(frac * Math.PI) * 10;
        var glow = 0.65 + 0.35 * Math.sin(time * 5 + l);
        ctx.fillStyle = 'rgba(255, 223, 118, ' + glow + ')';
        ctx.beginPath(); ctx.arc(lx, ly + 3, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Decor: Golden Cat Bell
    if (decor.indexOf('bell') !== -1) {
      ctx.save();
      ctx.fillStyle = '#ffd24c';
      ctx.strokeStyle = '#b3750c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(width / 2 + 54, headerH - 24, 11, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b3750c';
      ctx.beginPath(); ctx.arc(width / 2 + 54, headerH - 22, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Cat Chef in center
    var skin = global.MochiLevels.CAT_SKINS[0];
    for (var s = 0; s < global.MochiLevels.CAT_SKINS.length; s++) {
      if (global.MochiLevels.CAT_SKINS[s].id === state.activeCat) {
        skin = global.MochiLevels.CAT_SKINS[s];
        break;
      }
    }
    drawCatChef(ctx, width / 2, headerH - 35, 0.84, skin, state.catCheerTimer, time);

    // Wooden counter bar separating header from shelves
    ctx.fillStyle = '#d99c62';
    ctx.fillRect(0, headerH - 8, width, 8);
    ctx.fillStyle = '#f2c794';
    ctx.fillRect(0, headerH - 8, width, 3);
  }

  function drawShelf(ctx, rect, shelf, opts) {
    opts = opts || {};
    var x = rect.x, y = rect.y, w = rect.w, h = rect.h;

    ctx.save();
    // Shelf recess
    var bg = shelf.extra ? '#fff3cc' : '#ecd0ae';
    ctx.fillStyle = bg;
    ctx.strokeStyle = shelf.extra ? '#df9e24' : '#b77d48';
    ctx.lineWidth = shelf.extra ? 3 : 2.5;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    // Inner depth shadow
    ctx.fillStyle = 'rgba(135, 80, 38, 0.14)';
    roundRect(ctx, x + 3, y + 3, w - 6, h * 0.46, 10);
    ctx.fill();

    // Wooden plank bottom
    ctx.fillStyle = shelf.extra ? '#f2b844' : '#cf9057';
    roundRect(ctx, x - 3, y + h - 11, w + 6, 12, 6);
    ctx.fill();
    ctx.strokeStyle = shelf.extra ? '#a86b0d' : '#8c5328';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Highlight when valid drop target or flash
    if (opts.highlightTarget) {
      ctx.strokeStyle = '#5eb984';
      ctx.lineWidth = 3.5;
      roundRect(ctx, x - 1, y - 1, w + 2, h + 2, 15);
      ctx.stroke();
    }
    if (shelf.flash > 0) {
      ctx.fillStyle = 'rgba(255, 240, 150, ' + Math.min(0.65, shelf.flash) + ')';
      roundRect(ctx, x, y, w, h, 14);
      ctx.fill();
    }

    // Back layer peek (dimmed, smaller, shifted up)
    if (shelf.layers && shelf.layers.length > 0) {
      var backRow = shelf.layers[0];
      var slotW = w / 3;
      var backSize = Math.min(slotW * 0.72, h * 0.56);
      for (var bc = 0; bc < 3; bc++) {
        if (backRow[bc]) {
          drawDessert(ctx, backRow[bc].type, x + slotW * (bc + 0.5), y + h * 0.34, backSize, {
            alpha: 0.42,
            noShadow: true,
            hidden: false
          });
        }
      }
    }

    // Ribbon-locked overlay
    if (shelf.locked) {
      ctx.fillStyle = 'rgba(255, 236, 214, 0.58)';
      roundRect(ctx, x + 2, y + 2, w - 4, h - 10, 12);
      ctx.fill();
      // Diagonal pink ribbon
      ctx.strokeStyle = '#ff6d88';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 10, y + 8);
      ctx.lineTo(x + w - 10, y + h - 14);
      ctx.moveTo(x + w - 10, y + 8);
      ctx.lineTo(x + 10, y + h - 14);
      ctx.stroke();
      // Lock pill
      var badgeW = 68, badgeH = 24;
      ctx.fillStyle = '#ff6d88';
      roundRect(ctx, x + w / 2 - badgeW / 2, y + h / 2 - badgeH / 2 - 2, badgeW, badgeH, 12);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎀 ×' + shelf.lockRemaining, x + w / 2, y + h / 2 - 2);
    }

    ctx.restore();
  }

  global.MochiArt = {
    roundRect: roundRect,
    drawDessert: drawDessert,
    drawCatChef: drawCatChef,
    drawBakeryHeader: drawBakeryHeader,
    drawShelf: drawShelf
  };
})(window);
