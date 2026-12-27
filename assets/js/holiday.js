(function () {
  // Автоматическое переключение после 10 января 2027 года (МСК):
  // До 10 января: новогодняя лента, праздничная обложка и режим «Раздувание снежинок».
  // С 11 января: стандартная обложка и режим «Техно-колесо Kodo» (можно переключать вручную).
  var CUTOFF = new Date("2027-01-11T00:00:00+03:00");
  var isHoliday = (new Date()) < CUTOFF;
  var STORAGE_KEY = "skymonitor_cursor_fx_v1";

  function applyStandardTheme() {
    document.body.classList.remove("ny-mode");
    var swapImgs = document.querySelectorAll("img[data-regular-src]");
    for (var i = 0; i < swapImgs.length; i++) {
      var regular = swapImgs[i].getAttribute("data-regular-src");
      if (regular) swapImgs[i].src = regular;
    }
  }

  if (!isHoliday) {
    applyStandardTheme();
  }

  var canvas = document.getElementById("ny-snow");
  if (!canvas || !canvas.getContext) return;

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    canvas.style.display = "none";
    return;
  }

  var isTouch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  var ctx = canvas.getContext("2d");
  var w = 0, h = 0, dpr = 1;
  var rafId = null;
  var lastTime = 0;

  var defaultMode = isHoliday ? "snow" : (isTouch ? "off" : "wheel");
  var mode = defaultMode;
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "snow" || saved === "wheel" || saved === "off") {
      mode = saved;
    }
  } catch (_) {}

  // Pointer state
  var pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    speed: 0,
    active: false,
    lastMove: 0
  };

  // --- SNOWFLAKES STATE (blown & swirled by cursor) ---
  var flakes = [];
  var gusts = [];

  function initFlakes() {
    flakes = [];
    var count = isTouch ? 22 : Math.min(72, Math.max(44, Math.floor((w * h) / 22000)));
    for (var i = 0; i < count; i++) {
      var isCrystal = (i % 3 !== 0);
      var isGold = (!isCrystal && isHoliday && (i % 6 === 0));
      var baseR = isCrystal ? (3.6 + Math.random() * 4.4) : (1.3 + Math.random() * 2.0);
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: 0,
        baseVx: -0.18 + Math.random() * 0.36,
        baseVy: 0.22 + Math.random() * 0.45,
        r: baseR,
        rot: Math.random() * Math.PI * 2,
        vrot: (-0.014 + Math.random() * 0.028),
        phase: Math.random() * Math.PI * 2,
        alpha: isCrystal ? (0.20 + Math.random() * 0.30) : (0.28 + Math.random() * 0.38),
        crystal: isCrystal,
        gold: isGold
      });
    }
  }

  function drawCrystal(x, y, r, rot, alpha, gold) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = gold
      ? "rgba(246, 211, 101, " + alpha.toFixed(3) + ")"
      : "rgba(186, 230, 253, " + alpha.toFixed(3) + ")";
    ctx.lineWidth = r > 5.5 ? 1.05 : 0.85;
    ctx.lineCap = "round";
    for (var k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r, 0);
      var b1 = r * 0.56;
      var bl = r * 0.28;
      ctx.moveTo(b1, 0);
      ctx.lineTo(b1 + bl * 0.72, -bl * 0.72);
      ctx.moveTo(b1, 0);
      ctx.lineTo(b1 + bl * 0.72, bl * 0.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- ROLLING TECH WHEEL STATE (holographic Kodo TPMS wheel) ---
  var wheel = {
    x: -200,
    y: -200,
    initialized: false,
    rot: 0,
    heading: 0,
    speed: 0,
    radius: 17,
    alpha: 0
  };
  var treadMarks = [];
  var treadAccum = 0;

  function drawTechWheel(x, y, r, rot, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    // Soft cyan outer halo
    var g = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
    g.addColorStop(0, "rgba(56, 189, 248, 0.16)");
    g.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Non-rotating outer HUD TPMS bracket arcs
    ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r + 4.5, -0.55, 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r + 4.5, Math.PI - 0.55, Math.PI + 0.55);
    ctx.stroke();

    // Rotating tire + rim
    ctx.rotate(rot);

    // Outer tire wall
    ctx.strokeStyle = "rgba(56, 189, 248, 0.82)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle tread notches around circumference
    ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
    ctx.lineWidth = 1.1;
    for (var t = 0; t < 12; t++) {
      var ta = (t * Math.PI * 2) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ta) * (r - 1.2), Math.sin(ta) * (r - 1.2));
      ctx.lineTo(Math.cos(ta) * (r + 1.3), Math.sin(ta) * (r + 1.3));
      ctx.stroke();
    }

    // Inner rim ring
    ctx.strokeStyle = "rgba(56, 189, 248, 0.58)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
    ctx.stroke();

    // 5 twin-style Kodo spokes
    ctx.strokeStyle = "rgba(125, 211, 252, 0.78)";
    ctx.lineWidth = 1.25;
    for (var s = 0; s < 5; s++) {
      var sa = (s * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * (r * 0.22), Math.sin(sa) * (r * 0.22));
      ctx.lineTo(Math.cos(sa) * (r * 0.65), Math.sin(sa) * (r * 0.65));
      ctx.stroke();
    }

    // Center hub cap + subtle crimson brake caliper dot
    ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
    ctx.beginPath();
    ctx.arc(r * 0.42, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(224, 242, 254, 0.9)";
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === "snow") initFlakes();
  }

  // Event listeners
  if (!isTouch) {
    window.addEventListener("mousemove", function (e) {
      var now = performance.now();
      if (pointer.active) {
        var dt = Math.max(8, now - pointer.lastMove);
        var nvx = (e.clientX - pointer.x) / (dt / 16.6);
        var nvy = (e.clientY - pointer.y) / (dt / 16.6);
        pointer.vx = pointer.vx * 0.45 + nvx * 0.55;
        pointer.vy = pointer.vy * 0.45 + nvy * 0.55;
        pointer.speed = Math.hypot(pointer.vx, pointer.vy);
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMove = now;
      if (!wheel.initialized) {
        wheel.x = e.clientX + 26;
        wheel.y = e.clientY + 24;
        wheel.initialized = true;
      }
    }, { passive: true });

    window.addEventListener("mouseleave", function () {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.speed = 0;
    });

    window.addEventListener("click", function (e) {
      if (mode === "off") return;
      if (e.target && e.target.closest && e.target.closest("a, button, summary, input")) return;
      gusts.push({
        x: e.clientX,
        y: e.clientY,
        r: 8,
        maxR: mode === "snow" ? 170 : 68,
        alpha: mode === "snow" ? 0.42 : 0.55,
        gold: mode === "snow" && isHoliday
      });
      if (mode === "snow") {
        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          var dx = f.x - e.clientX;
          var dy = f.y - e.clientY;
          var dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 210) {
            var push = (1 - dist / 210) * 6.5;
            f.vx += (dx / dist) * push;
            f.vy += (dy / dist) * push;
            f.vrot += (Math.random() - 0.5) * 0.14;
          }
        }
      }
    });
  }

  function buildDock() {
    if (isTouch) return;
    var dock = document.createElement("div");
    dock.className = "fx-dock";
    dock.setAttribute("role", "group");
    dock.setAttribute("aria-label", "Анимация курсора");

    var opts = [
      { id: "snow", label: "❄ Снег" },
      { id: "wheel", label: "◎ Колесо" },
      { id: "off", label: "Выкл" }
    ];

    function syncButtons() {
      var btns = dock.querySelectorAll("button");
      for (var i = 0; i < btns.length; i++) {
        var active = btns[i].getAttribute("data-fx") === mode;
        btns[i].classList.toggle("is-active", active);
        btns[i].setAttribute("aria-pressed", active ? "true" : "false");
      }
    }

    for (var i = 0; i < opts.length; i++) {
      (function (opt) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-fx", opt.id);
        b.textContent = opt.label;
        b.addEventListener("click", function () {
          mode = opt.id;
          try { localStorage.setItem(STORAGE_KEY, mode); } catch (_) {}
          treadMarks = [];
          gusts = [];
          if (mode === "snow") initFlakes();
          syncButtons();
          if (mode === "off") {
            ctx.clearRect(0, 0, w, h);
            stop();
          } else {
            start();
          }
        });
        dock.appendChild(b);
      })(opts[i]);
    }
    syncButtons();
    document.body.appendChild(dock);
  }

  function stepSnow(dtScale, timeSec) {
    // Decay pointer velocity if cursor stopped moving
    if (performance.now() - pointer.lastMove > 50) {
      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
      pointer.speed *= 0.85;
    }

    var blowRadius = 150;
    var damping = Math.pow(0.945, dtScale);

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];

      // Aerodynamic cursor blow + gentle swirl
      if (pointer.active && !isTouch) {
        var dx = f.x - pointer.x;
        var dy = f.y - pointer.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < blowRadius) {
          var falloff = 1 - dist / blowRadius;
          var force = falloff * falloff * (0.42 + Math.min(pointer.speed, 18) * 0.085);
          // Radial push + tangential vortex swirl + cursor wind vector
          var nx = dx / dist;
          var ny = dy / dist;
          f.vx += (nx * force + -ny * force * 0.45 + pointer.vx * falloff * 0.055) * dtScale;
          f.vy += (ny * force + nx * force * 0.45 + pointer.vy * falloff * 0.055) * dtScale;
          f.vrot += (pointer.vx * 0.002 + falloff * 0.012) * dtScale;
        }
      }

      f.vx *= damping;
      f.vy *= damping;
      f.vrot = f.vrot * Math.pow(0.96, dtScale);

      // Clamp spin so it stays graceful
      if (f.vrot > 0.14) f.vrot = 0.14;
      if (f.vrot < -0.14) f.vrot = -0.14;

      f.x += (f.baseVx + Math.sin(timeSec * 0.75 + f.phase) * 0.22 + f.vx) * dtScale;
      f.y += (f.baseVy + f.vy) * dtScale;
      f.rot += f.vrot * dtScale;

      // Soft wrap around viewport
      if (f.y > h + 14) { f.y = -12; f.x = Math.random() * w; f.vx = 0; f.vy = 0; }
      if (f.y < -18) { f.y = h + 10; }
      if (f.x > w + 14) { f.x = -12; }
      if (f.x < -14) { f.x = w + 12; }

      var boostAlpha = Math.min(0.85, f.alpha + Math.hypot(f.vx, f.vy) * 0.06);
      if (f.crystal) {
        drawCrystal(f.x, f.y, f.r, f.rot, boostAlpha, f.gold);
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold
          ? "rgba(246, 211, 101, " + boostAlpha.toFixed(3) + ")"
          : "rgba(224, 242, 254, " + boostAlpha.toFixed(3) + ")";
        ctx.fill();
      }
    }
  }

  function stepWheel(dtScale) {
    if (isTouch) return;

    var targetAlpha = pointer.active ? 0.78 : 0;
    wheel.alpha += (targetAlpha - wheel.alpha) * Math.min(1, 0.1 * dtScale);

    if (wheel.initialized) {
      // Gentle offset so wheel rolls neatly beside cursor without blocking links/text
      var targetX = pointer.x + 28;
      var targetY = pointer.y + 26;
      var ease = Math.min(0.22, 0.075 * dtScale);
      var dx = (targetX - wheel.x) * ease;
      var dy = (targetY - wheel.y) * ease;

      // Cap max speed for a calm, weighty roll
      var stepDist = Math.hypot(dx, dy);
      var maxStep = 7.5 * dtScale;
      if (stepDist > maxStep) {
        dx = (dx / stepDist) * maxStep;
        dy = (dy / stepDist) * maxStep;
        stepDist = maxStep;
      }

      wheel.x += dx;
      wheel.y += dy;

      if (stepDist > 0.08) {
        var dirSign = (dx >= 0 ? 1 : -1);
        if (Math.abs(dx) < Math.abs(dy) * 0.35) {
          dirSign = dy >= 0 ? 1 : -1;
        }
        wheel.rot += (stepDist / wheel.radius) * dirSign;
        treadAccum += stepDist;
        if (treadAccum >= 11) {
          treadAccum = 0;
          var ang = Math.atan2(dy, dx);
          var px = -Math.sin(ang) * 4.2;
          var py = Math.cos(ang) * 4.2;
          treadMarks.push({ x: wheel.x + px, y: wheel.y + py, a: 0.36 });
          treadMarks.push({ x: wheel.x - px, y: wheel.y - py, a: 0.36 });
          if (treadMarks.length > 48) treadMarks.splice(0, 2);
        }
      }
    }

    // Draw fading holographic tread dots
    for (var i = treadMarks.length - 1; i >= 0; i--) {
      var tm = treadMarks[i];
      tm.a *= Math.pow(0.935, dtScale);
      if (tm.a < 0.015) { treadMarks.splice(i, 1); continue; }
      ctx.fillStyle = "rgba(56, 189, 248, " + tm.a.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(tm.x, tm.y, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    drawTechWheel(wheel.x, wheel.y, wheel.radius, wheel.rot, wheel.alpha);
  }

  function stepGusts(dtScale) {
    for (var i = gusts.length - 1; i >= 0; i--) {
      var g = gusts[i];
      g.r += 3.2 * dtScale;
      g.alpha *= Math.pow(0.92, dtScale);
      if (g.alpha < 0.015 || g.r > g.maxR) { gusts.splice(i, 1); continue; }
      ctx.strokeStyle = g.gold
        ? "rgba(246, 211, 101, " + g.alpha.toFixed(3) + ")"
        : "rgba(56, 189, 248, " + g.alpha.toFixed(3) + ")";
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function loop(now) {
    if (document.hidden || mode === "off") { rafId = null; return; }
    var dtMs = Math.min(50, Math.max(4, now - lastTime));
    var dtScale = dtMs / 16.666;
    lastTime = now;

    ctx.clearRect(0, 0, w, h);
    if (mode === "snow") {
      stepSnow(dtScale, now * 0.001);
    } else if (mode === "wheel") {
      stepWheel(dtScale);
    }
    stepGusts(dtScale);

    rafId = requestAnimationFrame(loop);
  }

  function start() {
    if (rafId !== null || mode === "off" || document.hidden) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  window.addEventListener("resize", resize, { passive: true });
  resize();
  buildDock();
  start();
})();
