/* intro.js - "The Path I Didn't Expect", a 72 second silent film.
   English on screen, the Arabic voice-over is shown as captions. One clock drives everything:
   it picks the scene, the timecode, the progress line and the count-up of the result.
   Skip: button or Escape. ?intro=0 skips, ?intro=1 forces. Plays on every fresh load (not when switching EN/AR). */
(function () {
  "use strict";
  try {
  var root = document.documentElement, el = document.getElementById("intro");
  if (!el) return;
  function remove() { if (el && el.parentNode) el.parentNode.removeChild(el); el = null; }
  if (!root.classList.contains("intro-on")) return remove();

  function now0() { return (window.performance && performance.now) ? performance.now() : +new Date(); }
  var S = [0, 9, 16, 22, 31, 37, 45, 53, 60], END = 74,
    scenes = [].slice.call(el.querySelectorAll(".sn")),
    cnt = document.getElementById("inCount"), tc = document.getElementById("inTc"),
    line = document.getElementById("inLine"), num = document.getElementById("inNum"), fr = document.getElementById("inFr"),
    t = (/[?&]at=(\d+)/.exec(location.search) || [0, 0])[1] * 1, last = now0(), cur = -1, leaving = false, lastFrame = now0();

  /* optional real photos: a missing file simply keeps the drawn art */
  [].forEach.call(el.querySelectorAll("[data-photo]"), function (p) {
    var im = new Image();
    im.onload = function () { p.style.backgroundImage = "url(" + im.src + ")"; p.parentNode.classList.add("has"); };
    im.src = p.getAttribute("data-photo");
  });

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function leave() {
    if (leaving || !el) return; leaving = true;
    el.classList.add("out");
    setTimeout(function () { root.classList.add("go"); }, 380);
    setTimeout(function () { root.classList.remove("intro-on"); remove(); }, 1500);
  }
  function scene(n) {
    cur = n;
    [].forEach.call(el.querySelectorAll("#inTl button"), function (b, i) { b.className = i === n ? "now" : i < n ? "done" : ""; });
    document.getElementById("inCam").textContent = ["CAM A, 35mm","CAM A, close-up","CAM B, wide","CAM B, dolly in","CAM A, 85mm","CAM C, portrait","CAM A, macro","CAM B, montage","CAM A, final take"][n];
    el.setAttribute("data-s", n + 1);
    scenes.forEach(function (s, i) { s.classList.toggle("on", i === n); });
    cnt.textContent = pad(n + 1) + " / 09";
  }
  function step(now) {
    if (leaving || !el) return;
    var dt = Math.max(0, (now - last) / 1000); last = now;
    if (waiting) return;
    if (!document.hidden) t += Math.min(dt, 0.25);
    var n = 0; for (var i = 0; i < S.length; i++) if (t >= S[i]) n = i;
    if (n !== cur) scene(n);
    var lt = t - S[n];
    if (n === 1) { var k = Math.min(1, Math.max(0, (lt - 0.8) / 3.6)); num.textContent = (80.37 * (1 - Math.pow(1 - k, 3))).toFixed(2); }
    if (n === 7) fr.textContent = lt >= 4.6 ? "Mazaq" : lt >= 2.6 ? "LearnVerse" : "Uns";
    line.style.setProperty("--p", Math.min(1, t / END).toFixed(3));
    var s = Math.max(0, Math.floor(Math.min(t, END)));
    tc.textContent = (s >= 60 ? "01:" + pad(s - 60) : "00:" + pad(s)) + " / 01:14";
    if (t >= END) leave();
  }
  /* main clock = requestAnimationFrame; the watchdog takes over if a device/webview throttles or pauses rAF */
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(now0()); }, 33); };
  function loop(now) {
    if (leaving || !el) return;
    lastFrame = now0(); step(lastFrame); raf(loop);
  }
  var dog = setInterval(function () {
    if (leaving || !el) return clearInterval(dog);
    if (now0() - lastFrame > 400) step(now0());
  }, 250);
  document.addEventListener("visibilitychange", function () { el && el.classList.toggle("paused", document.hidden); });
  [].forEach.call(el.querySelectorAll("#inTl button"), function (b, i) {
    b.addEventListener("click", function () { t = S[i] + 0.01; el.classList.add("cut"); });
  });
  var en = document.getElementById("inEnter"), ag = document.getElementById("inAgain");
  if (en) en.addEventListener("click", leave);
  if (ag) ag.addEventListener("click", function () { t = 0; });
  /* cinema entrance: walk down the aisle, past the seats, into the screen. The film clock stays
     frozen ("wait") until we arrive, then the slate and countdown play as before. */
  function cinema(go, done) {
    var box = el.querySelector(".curtain"), cv = document.createElement("canvas"), g = cv.getContext && cv.getContext("2d");
    if (!box || !g || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return go.addEventListener("click", done);
    cv.className = "hall"; cv.setAttribute("aria-hidden", "true");
    box.insertBefore(cv, box.firstChild); box.classList.add("has-hall");
    var W, H, F, DUR = 5.5, SZ = 18, began = 0, over = false;
    function size() {
      var r = window.devicePixelRatio > 1 ? 1.5 : 1;
      W = box.clientWidth; H = box.clientHeight; F = Math.min(W * 1.15, H * 1.15);
      cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    }
    function ease(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
    function poly(c, a) {
      g.fillStyle = c; g.beginPath(); g.moveTo(a[0], a[1]);
      for (var i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]);
      g.closePath(); g.fill();
    }
    function box4(c, x, y, w, h, r) {
      g.fillStyle = c; g.beginPath(); g.moveTo(x, y + h);
      g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.lineTo(x + w - r, y);
      g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h); g.closePath(); g.fill();
    }
    function draw(sec) {
      var k = ease(sec / DUR), end = Math.min(F * 6 / (W * .6), F * 3.6 / (H * .85)),
        cam = (SZ - end) * k, d = SZ - cam,
        hy = H * .5 * (1 - k) + (H / 2 + F * 1.4 / end) * k + Math.sin(sec * 7) * 4 * Math.sin(Math.PI * k);
      function X(x, z) { return W / 2 + F * x / z; }
      function Y(y, z) { return hy + F * y / z; }
      g.fillStyle = "#0b0610"; g.fillRect(0, 0, W, H);
      /* floor, aisle carpet and its guide lights */
      poly("#140a12", [0, Y(1.6, d), W, Y(1.6, d), W, H, 0, H]);
      poly("#3a0d18", [X(-.8, d), Y(1.6, d), X(.8, d), Y(1.6, d), X(.8, .5), Y(1.6, .5), X(-.8, .5), Y(1.6, .5)]);
      /* the screen, its glow and the curtains that open as we walk in */
      var sx = X(-6, d), sy = Y(-3.2, d), sw = X(6, d) - sx, sh = Y(.4, d) - sy;
      var glow = g.createRadialGradient(W / 2, sy + sh / 2, 0, W / 2, sy + sh / 2, sw);
      glow.addColorStop(0, "rgba(243,230,200,.22)"); glow.addColorStop(1, "rgba(243,230,200,0)");
      g.fillStyle = glow; g.fillRect(0, 0, W, H);
      g.fillStyle = "#e9e2d2"; g.fillRect(sx, sy, sw, sh);
      var open = ease((sec - .3) / 2.2), cw = sw / 2 * (1 - open * .96);
      [0, 1].forEach(function (side) {
        var x0 = side ? sx + sw - cw : sx;
        for (var i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#8e1224" : "#5c0916"; g.fillRect(x0 + cw * i / 6, sy - sh * .06, cw / 6 + 1, sh * 1.12); }
      });
      /* seat rows, far to near */
      for (var z = SZ - 3; z >= 1.5; z -= 1.5) {
        var dz = z - cam; if (dz < .45) continue;
        var u = F / dz, light = Math.max(.35, 1 - dz / 24);
        for (var n = 0; n < 5; n++) for (var s = -1; s <= 1; s += 2) {
          var cx = X(s * (1.3 + n * .92), dz), w = .82 * u, top = Y(.55, dz), h = Y(1.6, dz) - top;
          if (cx + w / 2 < 0 || cx - w / 2 > W) continue;
          box4("rgb(" + Math.round(128 * light) + "," + Math.round(18 * light) + "," + Math.round(38 * light) + ")", cx - w / 2, top, w, h, w * .3);
          box4("rgba(255,190,170," + (.16 * light) + ")", cx - w * .34, top + h * .07, w * .68, h * .2, w * .18);
          box4("#17070c", cx - w / 2 - .05 * u, top + h * .5, .1 * u, h * .5, .04 * u);
        }
        g.fillStyle = "#ffd98a";
        [-.8, .8].forEach(function (x) { g.beginPath(); g.arc(X(x, dz), Y(1.58, dz), Math.max(1, .025 * u), 0, 7); g.fill(); });
      }
      /* projector beam */
      poly("rgba(255,240,205,.05)", [W * .47, 0, W * .53, 0, sx + sw, sy + sh, sx, sy + sh]);
    }
    function finish() {
      if (over || !el) return; over = true;
      box.classList.add("arrived");
      setTimeout(done, 700);
    }
    function frame() {
      if (over || !el || leaving) return;
      var sec = (now0() - began) / 1000;
      draw(Math.min(sec, DUR));
      if (sec >= DUR) finish(); else raf(frame);
    }
    size(); draw(0);
    addEventListener("resize", function () { if (!over && el) { size(); if (!began) draw(0); } });
    go.addEventListener("click", function () {
      if (began) return;
      began = now0(); box.classList.add("entering"); raf(frame);
      setTimeout(finish, DUR * 1000 + 800); /* in case rAF is throttled */
    });
  }
  var waiting = true, go = document.getElementById("inStart");
  clearTimeout(window.__introT); /* the visitor decides when the film starts */
  function start() {
    if (!waiting) return;
    waiting = false; t = -1.5; last = now0();
    el.classList.remove("wait"); el.classList.add("run");
  }
  if (go) { cinema(go, start); go.focus(); } else start();
  var sk = document.getElementById("inSkip"); if (sk) sk.addEventListener("click", leave);
  addEventListener("keydown", function (e) { if (e.key === "Escape") leave(); });
  raf(loop);
} catch (err) {
    var r = document.documentElement, i = document.getElementById("intro");
    r.classList.remove("intro-on"); r.classList.add("go");
    if (i && i.parentNode) i.parentNode.removeChild(i);
  }
})();
