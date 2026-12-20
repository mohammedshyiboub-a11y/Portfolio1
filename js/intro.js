/* intro.js - about 8 seconds. A blank design frame draws itself, then becomes my four services
   (mobile app, website, dashboard, UX case study) one by one, and finally shows my name.
   Skip: button or Escape. ?intro=0 skips, ?intro=1 forces (handled by the boot script in template.html). No sound. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro");
  if (!el) return;
  function remove() { if (el && el.parentNode) el.parentNode.removeChild(el); el = null; }
  if (!root.classList.contains("intro-on")) return remove();
  var cnt = document.getElementById("inCount"), tc = document.getElementById("inTc"), lab = el.querySelector(".nb-lab span"), line = document.getElementById("inLine"),
    scenes = [].slice.call(el.querySelectorAll(".sc")), timers = [], leaving = false;
  scenes.forEach(function (g) { [].slice.call(g.children).forEach(function (c, i) { c.style.setProperty("--i", i); }); });
  var T = [800, 2400, 4000, 5600, 7200], OUT = 8400;
  function set(n) {
    el.setAttribute("data-s", n);
    scenes.forEach(function (g, i) { g.classList.toggle("on", i === n - 1); });
    if (n >= 1 && n <= 4) cnt.textContent = "0" + n + " / 04";
    if (n === 5) cnt.textContent = "04 / 04";
    var cp = el.querySelectorAll(".cp h4");
    if (lab && cp[n - 1]) lab.textContent = cp[n - 1].textContent;
  }
  function leave() {
    if (leaving || !el) return; leaving = true;
    timers.forEach(clearTimeout);
    el.classList.add("out");
    setTimeout(function () { root.classList.add("go"); }, 380);
    setTimeout(function () { root.classList.remove("intro-on"); remove(); }, 1500);
  }
  T.forEach(function (ms, i) { timers.push(setTimeout(function () { set(i + 1); }, ms)); });
  timers.push(setTimeout(leave, OUT));
  var t0 = performance.now();
  (function tick() { if (leaving || !el) return; var pr = Math.min(1, (performance.now() - t0) / OUT); line.style.setProperty("--p", pr.toFixed(3)); if (tc) tc.textContent = "00:0" + Math.min(8, Math.floor(pr * 8.4)) + " / 00:08"; requestAnimationFrame(tick); })();
  document.getElementById("inSkip").addEventListener("click", leave);
  addEventListener("keydown", function (e) { if (e.key === "Escape") leave(); });
})();
