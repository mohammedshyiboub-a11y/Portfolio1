/* flow.js - scroll-linked section transitions: content rises in, text lights up word by word */
(function () {
  "use strict";
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var blocks = [].slice.call(document.querySelectorAll("main section:not(.hero) > .wrap, section:not(.hero):not(.sn) > .wrap"));
  var texts = [].slice.call(document.querySelectorAll(".about-p, .sh .sub")).map(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    return { el: el, w: words.map(function (t, i) {
      var s = document.createElement("span"); s.className = "wd"; s.textContent = t;
      el.appendChild(s); if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      return s;
    }) };
  });
  var heroIn = document.querySelector(".hero-in"), giant = document.querySelector(".giant");
  var icons = [].slice.call(document.querySelectorAll(".fl-i")), busy = false;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint() {
    busy = false;
    var vh = innerHeight, y = scrollY;
    var end = document.documentElement.scrollHeight - vh - y < 4;
    blocks.forEach(function (b) {
      var r = b.parentNode.getBoundingClientRect();
      var k = end ? 1 : clamp((vh - r.top) / (vh * 0.5));
      var out = clamp(r.bottom / (vh * 0.45));
      b.style.opacity = (Math.min(k, 0.25 + 0.75 * out)).toFixed(3);
      b.style.transform = k < 1 ? "translate3d(0," + ((1 - k) * 90).toFixed(1) + "px,0) scale(" + (0.94 + 0.06 * k).toFixed(3) + ")" : "";
    });
    texts.forEach(function (t) {
      var r = t.el.getBoundingClientRect(), k = end ? 1 : clamp((vh * 0.92 - r.top) / (vh * 0.42));
      var n = Math.round(k * t.w.length);
      t.w.forEach(function (s, i) { s.classList.toggle("lit", i < n); });
    });
    if (y < vh * 1.2) {
      var p = clamp(y / vh);
      if (heroIn) { heroIn.style.transform = "translate3d(0," + (p * 70).toFixed(1) + "px,0)"; heroIn.style.opacity = (1 - p * 0.85).toFixed(3); }
      if (giant) giant.style.transform = "translate3d(0," + (p * 190).toFixed(1) + "px,0)";
    }
    icons.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      el.style.translate = "0 " + ((r.top - vh * 0.2) * +el.getAttribute("data-sp")).toFixed(1) + "px";
    });
  }
  function ask() { if (!busy) { busy = true; requestAnimationFrame(paint); } }
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  paint();
})();
