(function () {
  // Автоматическое отключение новогодней тематики после 10 января 2027 года (МСК)
  var CUTOFF = new Date("2027-01-11T00:00:00+03:00");
  var isHoliday = (new Date()) < CUTOFF;

  function applyStandardTheme() {
    document.body.classList.remove("ny-mode");
    var swapImgs = document.querySelectorAll("img[data-regular-src]");
    for (var i = 0; i < swapImgs.length; i++) {
      var regular = swapImgs[i].getAttribute("data-regular-src");
      if (regular) swapImgs[i].src = regular;
    }
  }

  if (!isHoliday || !document.body.classList.contains("ny-mode")) {
    applyStandardTheme();
    return;
  }

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var canvas = document.getElementById("ny-snow");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var w = 0, h = 0;
  var flakes = [];
  var count = Math.min(36, Math.max(18, Math.floor(window.innerWidth / 40)));

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  for (var i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.0 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.75,
      vx: -0.25 + Math.random() * 0.5,
      a: 0.18 + Math.random() * 0.38
    });
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.01) * 0.2;
      if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(254, 243, 199, " + f.a.toFixed(2) + ")";
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
