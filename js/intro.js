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
  var S = [0, 9, 18, 28, 38, 50, 62], END = 72,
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
    el.setAttribute("data-s", n + 1);
    scenes.forEach(function (s, i) { s.classList.toggle("on", i === n); });
    cnt.textContent = pad(n + 1) + " / 07";
  }
  function step(now) {
    if (leaving || !el) return;
    var dt = Math.max(0, (now - last) / 1000); last = now;
    if (!document.hidden) t += Math.min(dt, 0.25);
    var n = 0; for (var i = 0; i < S.length; i++) if (t >= S[i]) n = i;
    if (n !== cur) scene(n);
    var lt = t - S[n];
    if (n === 1) { var k = Math.min(1, Math.max(0, (lt - 0.8) / 3.6)); num.textContent = (80.37 * (1 - Math.pow(1 - k, 3))).toFixed(2); }
    if (n === 5) fr.textContent = lt >= 8.2 ? "Mazaq" : lt >= 4.5 ? "LearnVerse" : "Uns";
    line.style.setProperty("--p", Math.min(1, t / END).toFixed(3));
    var s = Math.floor(Math.min(t, END));
    tc.textContent = (s >= 60 ? "01:" + pad(s - 60) : "00:" + pad(s)) + " / 01:12";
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
  var sk = document.getElementById("inSkip"); if (sk) sk.addEventListener("click", leave);
  addEventListener("keydown", function (e) { if (e.key === "Escape") leave(); });
  raf(loop);
} catch (err) {
    var r = document.documentElement, i = document.getElementById("intro");
    r.classList.remove("intro-on"); r.classList.add("go");
    if (i && i.parentNode) i.parentNode.removeChild(i);
  }
})();
