/* intro.js - about 5 seconds. A blank design frame draws itself, then becomes my four services
   (mobile app, website, dashboard, UX case study) one by one, and finally shows my name.
   Skip: button or Escape. ?intro=0 skips, ?intro=1 forces (handled by the boot script in template.html). No sound. */
(function () {
  "use strict";
  var root = document.documentElement, el = document.getElementById("intro");
  if (!el) return;
  function remove() { if (el && el.parentNode) el.parentNode.removeChild(el); el = null; }
  if (!root.classList.contains("intro-on")) return remove();
  var cnt = document.getElementById("inCount"), line = document.getElementById("inLine"),
    scenes = [].slice.call(el.querySelectorAll(".sc")), timers = [], leaving = false;
  scenes.forEach(function (g) { [].slice.call(g.children).forEach(function (c, i) { c.style.setProperty("--i", i); }); });
  var T = [900, 1750, 2600, 3450, 4300], OUT = 5300;
  function set(n) {
    el.setAttribute("data-s", n);
    scenes.forEach(function (g, i) { g.classList.toggle("on", i === n - 1); });
    if (n >= 1 && n <= 4) cnt.textContent = "0" + n + " / 04";
    if (n === 5) cnt.textContent = "04 / 04";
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
  (function tick() { if (leaving || !el) return; line.style.setProperty("--p", Math.min(1, (performance.now() - t0) / OUT).toFixed(3)); requestAnimationFrame(tick); })();
  document.getElementById("inSkip").addEventListener("click", leave);
  addEventListener("keydown", function (e) { if (e.key === "Escape") leave(); });
})();
