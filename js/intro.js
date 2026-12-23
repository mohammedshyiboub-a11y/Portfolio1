/* intro.js - "The Path I Didn't Expect", a 110 second silent film.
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
  var SPEED = 1.35; /* plays the whole film faster, choreography unchanged */
  var scenes = [].slice.call(el.querySelectorAll(".sn")), S = [], END = 0;
  scenes.forEach(function (s) { S.push(END); END += +s.getAttribute("data-dur"); });
  var
    cnt = document.getElementById("inCount"), tc = document.getElementById("inTc"),
    line = document.getElementById("inLine"), num = document.getElementById("inNum"), fr = document.getElementById("inFr"),
    t = (/[?&]at=(\d+)/.exec(location.search) || [0, 0])[1] * 1, last = now0(), cur = -1, leaving = false, lastFrame = now0();

  function clock(s) { return pad(Math.floor(s / 60)) + ":" + pad(s % 60); }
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
    document.getElementById("inCam").textContent = scenes[n].getAttribute("data-cam");
    el.classList.toggle("warm", scenes[n].classList.contains("warm"));
    el.classList.toggle("final", scenes[n].classList.contains("final"));
    el.classList.toggle("low", scenes[n].classList.contains("numsc") || scenes[n].classList.contains("e4"));
    el.setAttribute("data-s", n + 1);
    scenes.forEach(function (s, i) { s.classList.toggle("on", i === n); });
    cnt.textContent = pad(n + 1) + " / " + pad(scenes.length);
  }
  function step(now) {
    if (leaving || !el) return;
    var dt = Math.max(0, (now - last) / 1000); last = now;
    if (waiting) return;
    if (!document.hidden) t += Math.min(dt, 0.25) * SPEED;
    if (el.getAnimations) el.getAnimations({ subtree: true }).forEach(function (a) { if (a.playbackRate !== SPEED) a.playbackRate = SPEED; });
    var n = 0; for (var i = 0; i < S.length; i++) if (t >= S[i]) n = i;
    if (n !== cur) scene(n);
    var lt = t - S[n];
    if (scenes[n].classList.contains("numsc")) { var k = Math.min(1, Math.max(0, (lt - 0.8) / 3.6)); num.textContent = (80.37 * (1 - Math.pow(1 - k, 3))).toFixed(2); }
    if (scenes[n].classList.contains("e6")) fr.textContent = lt >= 4.6 ? "Mazaq" : lt >= 2.6 ? "LearnVerse" : "Uns";
    line.style.setProperty("--p", Math.min(1, t / END).toFixed(3));
    var s = Math.max(0, Math.floor(Math.min(t, END) / SPEED));
    var tot = Math.floor(END / SPEED);
    tc.textContent = clock(s) + " / " + clock(tot);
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
  var waiting = true, go = document.getElementById("inStart");
  clearTimeout(window.__introT); /* the visitor decides when the film starts */
  function start() {
    if (!waiting) return;
    waiting = false; t = -1.5; last = now0();
    el.classList.remove("wait"); el.classList.add("run");
  }
  if (go) { go.addEventListener("click", start); go.focus(); } else start();
  var sk = document.getElementById("inSkip"); if (sk) sk.addEventListener("click", leave);
  addEventListener("keydown", function (e) { if (e.key === "Escape") leave(); });
  raf(loop);
} catch (err) {
    var r = document.documentElement, i = document.getElementById("intro");
    r.classList.remove("intro-on"); r.classList.add("go");
    if (i && i.parentNode) i.parentNode.removeChild(i);
  }
})();
