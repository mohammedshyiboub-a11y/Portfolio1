/* flow.js - scroll-linked section transitions: content fades in softly, text lights up word by word */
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
  /* section transition: one soft fade-and-rise on first view, replayed on in-page link clicks */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var b = e.target.querySelector(":scope > .wrap");
        b.classList.remove("sec-wait"); b.classList.add("sec-in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    blocks.forEach(function (b) { b.classList.add("sec-wait"); io.observe(b.parentNode); });
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      var s = a && a.getAttribute("href").length > 1 && document.getElementById(a.getAttribute("href").slice(1));
      var b = s && s.querySelector(":scope > .wrap");
      if (!b || blocks.indexOf(b) < 0) return;
      b.classList.remove("sec-wait", "sec-in"); void b.offsetWidth; b.classList.add("sec-in");
    });
  }
  if (matchMedia("(hover: none), (max-width: 820px)").matches) { texts.forEach(function (t) { t.w.forEach(function (s) { s.classList.add("lit"); }); }); return; }
  var heroIn = document.querySelector(".hero-in"), giant = document.querySelector(".giant");
  var icons = [].slice.call(document.querySelectorAll(".fl-i")), busy = false;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function paint() {
    busy = false;
    var vh = innerHeight, y = scrollY;
    var end = document.documentElement.scrollHeight - vh - y < 4;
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
