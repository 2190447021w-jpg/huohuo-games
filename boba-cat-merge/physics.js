/* Boba Cat Merge: Tea Shop — Custom 2D Sub-Stepped Circle Physics Engine */
(function (global) {
  'use strict';

  var GRAVITY = 1380;          // px/s^2
  var SUB_STEPS = 8;
  var RESTITUTION = 0.16;      // soft squishy boba bounce
  var WALL_FRICTION = 0.96;
  var AIR_DAMP = 0.996;
  var ANGULAR_DAMP = 0.965;
  var DANGER_GRACE_SEC = 3.0;

  function createWorld(cup, tiers) {
    var nextId = 1;
    var bodies = [];
    var dangerTimer = 0;

    function addBody(tier, x, y, vx, vy) {
      var t = tiers[tier];
      var b = {
        id: nextId++,
        tier: tier,
        r: t.r,
        mass: t.r * t.r,
        x: x,
        y: y,
        vx: vx || 0,
        vy: vy || 0,
        angle: (Math.random() - 0.5) * 0.35,
        angVel: 0,
        age: 0,
        collided: false,
        scale: 1.0,
        scaleVel: 0,
        merging: false,
      };
      bodies.push(b);
      return b;
    }

    function clampToCup(b) {
      var minX = cup.left + b.r + 2;
      var maxX = cup.right - b.r - 2;
      var maxY = cup.bottom - b.r - 2;
      var bounced = 0;

      if (b.x < minX) {
        b.x = minX;
        if (b.vx < 0) {
          bounced = Math.max(bounced, Math.abs(b.vx));
          b.vx = -b.vx * RESTITUTION;
          b.angVel += b.vy * 0.002;
        }
        b.collided = true;
      } else if (b.x > maxX) {
        b.x = maxX;
        if (b.vx > 0) {
          bounced = Math.max(bounced, Math.abs(b.vx));
          b.vx = -b.vx * RESTITUTION;
          b.angVel -= b.vy * 0.002;
        }
        b.collided = true;
      }

      if (b.y > maxY) {
        b.y = maxY;
        if (b.vy > 0) {
          bounced = Math.max(bounced, Math.abs(b.vy));
          b.vy = -b.vy * RESTITUTION;
          if (Math.abs(b.vy) < 28) b.vy = 0;
          b.vx *= WALL_FRICTION;
          b.angVel = b.vx / Math.max(12, b.r);
        }
        b.collided = true;
      }
      return bounced;
    }

    function step(dt, callbacks) {
      callbacks = callbacks || {};
      var subDt = dt / SUB_STEPS;
      var maxBounce = 0;
      var pendingMerges = [];
      var mergedSet = Object.create(null);

      for (var s = 0; s < SUB_STEPS; s++) {
        // 1. Integrate forces
        for (var i = 0; i < bodies.length; i++) {
          var b = bodies[i];
          b.vy += GRAVITY * subDt;
          b.vx *= Math.pow(AIR_DAMP, subDt * 60);
          b.vy *= Math.pow(AIR_DAMP, subDt * 60);
          b.x += b.vx * subDt;
          b.y += b.vy * subDt;
          b.angle += b.angVel * subDt;
          b.angVel *= Math.pow(ANGULAR_DAMP, subDt * 60);

          var wb = clampToCup(b);
          if (wb > maxBounce) maxBounce = wb;
        }

        // 2. Pairwise circle collision & merge detection
        var n = bodies.length;
        for (var i = 0; i < n; i++) {
          var a = bodies[i];
          if (mergedSet[a.id]) continue;
          for (var j = i + 1; j < n; j++) {
            var b = bodies[j];
            if (mergedSet[b.id]) continue;

            var dx = b.x - a.x;
            var dy = b.y - a.y;
            var minDist = a.r + b.r;
            var distSq = dx * dx + dy * dy;

            if (distSq < minDist * minDist) {
              // Same tier => merge!
              if (a.tier === b.tier) {
                mergedSet[a.id] = true;
                mergedSet[b.id] = true;
                pendingMerges.push([a, b]);
                break;
              }

              a.collided = true;
              b.collided = true;

              var dist = Math.sqrt(distSq) || 0.0001;
              var nx = dx / dist;
              var ny = dy / dist;
              var overlap = minDist - dist;

              // Positional correction weighted by inverse mass
              var invA = 1 / a.mass;
              var invB = 1 / b.mass;
              var invSum = invA + invB;
              var corr = overlap * 0.85 / invSum;
              a.x -= nx * corr * invA;
              a.y -= ny * corr * invA;
              b.x += nx * corr * invB;
              b.y += ny * corr * invB;

              // Relative velocity along normal
              var rvx = b.vx - a.vx;
              var rvy = b.vy - a.vy;
              var velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                var impulse = -(1 + RESTITUTION) * velAlongNormal / invSum;
                var ix = impulse * nx;
                var iy = impulse * ny;
                a.vx -= ix * invA;
                a.vy -= iy * invA;
                b.vx += ix * invB;
                b.vy += iy * invB;

                // Gentle tangential rolling friction
                var tx = -ny;
                var ty = nx;
                var vt = rvx * tx + rvy * ty;
                var frictionImpulse = -vt * 0.09 / invSum;
                a.vx -= frictionImpulse * tx * invA;
                a.vy -= frictionImpulse * ty * invA;
                b.vx += frictionImpulse * tx * invB;
                b.vy += frictionImpulse * ty * invB;

                a.angVel += vt * 0.0018;
                b.angVel -= vt * 0.0018;

                if (-velAlongNormal > maxBounce) maxBounce = -velAlongNormal;
              }
            }
          }
        }

        // Re-clamp walls after pair resolution
        for (var k = 0; k < bodies.length; k++) {
          clampToCup(bodies[k]);
        }
      }

      // Process merges after sub-steps
      if (pendingMerges.length > 0) {
        bodies = bodies.filter(function (b) { return !mergedSet[b.id]; });
        for (var m = 0; m < pendingMerges.length; m++) {
          var pair = pendingMerges[m];
          var a = pair[0];
          var b = pair[1];
          var mx = (a.x + b.x) * 0.5;
          var my = (a.y + b.y) * 0.5;
          var mvx = (a.vx + b.vx) * 0.35;
          var mvy = Math.min(-60, (a.vy + b.vy) * 0.35);

          if (a.tier + 1 < tiers.length) {
            var nextTier = a.tier + 1;
            var nb = addBody(nextTier, mx, my, mvx, mvy);
            nb.collided = true;
            nb.age = 0.6;
            nb.scale = 0.68;
            nb.scaleVel = 4.2;
            clampToCup(nb);
            if (callbacks.onMerge) callbacks.onMerge(nextTier, nb.x, nb.y, false);
          } else {
            // Double Golden Cat Parfait legendary bonus!
            if (callbacks.onMerge) callbacks.onMerge(a.tier, mx, my, true);
          }
        }
      }

      // Age, pop-in spring scale, and overflow danger check
      var overflowing = false;
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        b.age += dt;
        // Spring scale back to 1.0
        if (Math.abs(1 - b.scale) > 0.002 || Math.abs(b.scaleVel) > 0.002) {
          var force = (1 - b.scale) * 180;
          b.scaleVel = (b.scaleVel + force * dt) * Math.pow(0.75, dt * 60);
          b.scale += b.scaleVel * dt;
        } else {
          b.scale = 1;
          b.scaleVel = 0;
        }

        // Sleep micro-jitter
        if (Math.abs(b.vx) < 2 && Math.abs(b.vy) < 2 && b.collided) {
          b.vx *= 0.85;
          b.vy *= 0.85;
          b.angVel *= 0.85;
        }

        // Overflow check: settled items whose top edge crosses the danger line
        if (b.age > 0.95 && b.collided && (b.y - b.r) < cup.dangerY) {
          overflowing = true;
        }
      }

      if (overflowing) {
        dangerTimer += dt;
      } else {
        dangerTimer = Math.max(0, dangerTimer - dt * 1.8);
      }

      if (maxBounce > 170 && callbacks.onBounce) {
        callbacks.onBounce(maxBounce / 400);
      }

      return {
        dangerRatio: Math.min(1, dangerTimer / DANGER_GRACE_SEC),
        isOverflow: dangerTimer >= DANGER_GRACE_SEC,
      };
    }

    function shakeCup() {
      for (var i = 0; i < bodies.length; i++) {
        var b = bodies[i];
        b.vx += (Math.random() - 0.5) * 420;
        b.vy -= 260 + Math.random() * 240;
        b.angVel += (Math.random() - 0.5) * 6;
      }
      dangerTimer = Math.max(0, dangerTimer - 1.2);
    }

    function clearTopPercent(ratio) {
      if (bodies.length === 0) return [];
      var sorted = bodies.slice().sort(function (a, b) { return a.y - b.y; });
      var removeCount = Math.max(1, Math.ceil(sorted.length * (ratio || 0.4)));
      var removed = sorted.slice(0, removeCount);
      var removeIds = Object.create(null);
      for (var i = 0; i < removed.length; i++) removeIds[removed[i].id] = true;
      bodies = bodies.filter(function (b) { return !removeIds[b.id]; });
      dangerTimer = 0;
      return removed;
    }

    function removeById(id) {
      for (var i = 0; i < bodies.length; i++) {
        if (bodies[i].id === id) {
          var item = bodies[i];
          bodies.splice(i, 1);
          dangerTimer = Math.max(0, dangerTimer - 0.8);
          return item;
        }
      }
      return null;
    }

    function findAtPoint(px, py) {
      for (var i = bodies.length - 1; i >= 0; i--) {
        var b = bodies[i];
        var dx = px - b.x;
        var dy = py - b.y;
        if (dx * dx + dy * dy <= (b.r + 8) * (b.r + 8)) {
          return b;
        }
      }
      return null;
    }

    function reset() {
      bodies = [];
      dangerTimer = 0;
    }

    return {
      get bodies() { return bodies; },
      addBody: addBody,
      step: step,
      shakeCup: shakeCup,
      clearTopPercent: clearTopPercent,
      removeById: removeById,
      findAtPoint: findAtPoint,
      reset: reset,
    };
  }

  global.BobaPhysics = {
    createWorld: createWorld,
  };
})(window);
